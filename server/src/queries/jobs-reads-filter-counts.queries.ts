import { jobTypeTokenPattern } from "../utils/job-type-token-pattern.util";
import { splitLocationTokensExpression } from "./cross-model/aggregation-fragments.queries";
import {
  aggregateJobDescriptions,
  countDocumentsJobDescriptions,
} from "./job-description.queries";

const FILTER_COUNT_EXPERIENCE_BUCKETS = [
  "0-1 Years",
  "1-3 Years",
  "3-5 Years",
  "5+ Years",
] as const;

const FILTER_COUNT_JOB_TYPES = [
  "Hybrid",
  "On-Site",
  "Remote",
  "Full Time",
  "Internship",
  "Part Time",
] as const;

const FILTER_COUNT_DATE_RANGES = [
  "last_24_hours",
  "last_3_days",
  "last_7_days",
  "last_14_days",
  "last_30_days",
] as const;

const DATE_RANGE_OFFSET_MS: Record<string, number> = {
  last_24_hours: 24 * 60 * 60 * 1000,
  last_3_days: 3 * 24 * 60 * 60 * 1000,
  last_7_days: 7 * 24 * 60 * 60 * 1000,
  last_14_days: 14 * 24 * 60 * 60 * 1000,
  last_30_days: 30 * 24 * 60 * 60 * 1000,
};

const buildExperienceBucketCondition = (bucket: string) => {
  let minExp = 0;
  let maxExp = 0;

  switch (bucket) {
    case "0-1 Years":
      minExp = 0;
      maxExp = 1;
      break;
    case "1-3 Years":
      minExp = 1;
      maxExp = 3;
      break;
    case "3-5 Years":
      minExp = 3;
      maxExp = 5;
      break;
    case "5+ Years":
      minExp = 5;
      maxExp = 100;
      break;
    default:
      return {};
  }

  return {
    $expr: {
      $and: [
        {
          $cond: [
            { $eq: ["$experience_param", "Months"] },
            {
              $lte: [
                {
                  $divide: [
                    {
                      $convert: {
                        input: "$min_experience",
                        to: "double",
                        onError: 0,
                        onNull: 0,
                      },
                    },
                    12,
                  ],
                },
                maxExp,
              ],
            },
            {
              $lte: [
                {
                  $convert: {
                    input: "$min_experience",
                    to: "double",
                    onError: 0,
                    onNull: 0,
                  },
                },
                maxExp,
              ],
            },
          ],
        },
        {
          $cond: [
            { $eq: ["$experience_param", "Months"] },
            {
              $gte: [
                {
                  $cond: [
                    {
                      $eq: [
                        {
                          $divide: [
                            {
                              $convert: {
                                input: "$max_experience",
                                to: "double",
                                onError: 100,
                                onNull: 100,
                              },
                            },
                            12,
                          ],
                        },
                        0,
                      ],
                    },
                    100,
                    {
                      $divide: [
                        {
                          $convert: {
                            input: "$max_experience",
                            to: "double",
                            onError: 100,
                            onNull: 100,
                          },
                        },
                        12,
                      ],
                    },
                  ],
                },
                minExp,
              ],
            },
            {
              $gte: [
                {
                  $cond: [
                    {
                      $eq: [
                        {
                          $convert: {
                            input: "$max_experience",
                            to: "double",
                            onError: 100,
                            onNull: 100,
                          },
                        },
                        0,
                      ],
                    },
                    100,
                    {
                      $convert: {
                        input: "$max_experience",
                        to: "double",
                        onError: 100,
                        onNull: 100,
                      },
                    },
                  ],
                },
                minExp,
              ],
            },
          ],
        },
      ],
    },
  };
};

export interface JobFilterCounts {
  experience: Record<string, number>;
  jobType: Record<string, number>;
  locations: Record<string, number>;
  datePosted: Record<string, number>;
}

export async function getJobFilterCounts(
  now: Date = new Date()
): Promise<JobFilterCounts> {
  const activeMatch = { status: "active" };
  const experiencePromises = FILTER_COUNT_EXPERIENCE_BUCKETS.map(
    async (bucket) => {
      const rows = await aggregateJobDescriptions<{ count: number }>([
        { $match: activeMatch },
        { $match: buildExperienceBucketCondition(bucket) },
        { $count: "count" },
      ]);
      return rows[0]?.count ?? 0;
    }
  );
  const jobTypePromises = FILTER_COUNT_JOB_TYPES.map((type) =>
    countDocumentsJobDescriptions({
      ...activeMatch,
      job_type: new RegExp(`\\b(?:${jobTypeTokenPattern(type)})\\b`, "i"),
    })
  );
  const datePromises = FILTER_COUNT_DATE_RANGES.map((dateRange) => {
    const offset = DATE_RANGE_OFFSET_MS[dateRange] ?? 0;
    const startDate = new Date(now.getTime() - offset);
    return countDocumentsJobDescriptions({
      ...activeMatch,
      createdAt: { $gte: startDate, $lte: now },
    });
  });
  const locationsPromise = aggregateJobDescriptions<{
    _id: string;
    count: number;
  }>([
    { $match: { ...activeMatch, job_location: { $type: "string" } } },
    {
      $addFields: {
        tokens: splitLocationTokensExpression("$job_location", {
          lower: true,
        }),
      },
    },
    { $unwind: "$tokens" },
    { $group: { _id: "$tokens", count: { $sum: 1 } } },
  ]);

  const [experienceCounts, jobTypeCounts, dateCounts, locationRows] =
    await Promise.all([
      Promise.all(experiencePromises),
      Promise.all(jobTypePromises),
      Promise.all(datePromises),
      locationsPromise,
    ]);

  const experience: Record<string, number> = {};
  FILTER_COUNT_EXPERIENCE_BUCKETS.forEach((bucket, index) => {
    experience[bucket] = experienceCounts[index] ?? 0;
  });
  const jobType: Record<string, number> = {};
  FILTER_COUNT_JOB_TYPES.forEach((type, index) => {
    jobType[type] = jobTypeCounts[index] ?? 0;
  });
  const datePosted: Record<string, number> = {};
  FILTER_COUNT_DATE_RANGES.forEach((dateRange, index) => {
    datePosted[dateRange] = dateCounts[index] ?? 0;
  });
  const locations: Record<string, number> = {};
  for (const row of locationRows) {
    if (typeof row._id === "string" && typeof row.count === "number") {
      locations[row._id] = row.count;
    }
  }
  return { experience, jobType, locations, datePosted };
}

export async function getActiveJobLocations(): Promise<string[]> {
  const rows = (await aggregateJobDescriptions([
    { $match: { status: "active", job_location: { $type: "string" } } },
    {
      $addFields: {
        tokens: splitLocationTokensExpression("$job_location"),
      },
    },
    { $unwind: "$tokens" },
    { $project: { loc: "$tokens", createdAt: 1 } },
    { $match: { loc: { $ne: "" } } },
    { $group: { _id: "$loc", firstSeen: { $min: "$createdAt" } } },
    { $sort: { firstSeen: 1, _id: 1 } },
  ])) as Array<{ _id?: unknown }>;
  return rows
    .map((row) => row._id)
    .filter((value): value is string => typeof value === "string");
}
