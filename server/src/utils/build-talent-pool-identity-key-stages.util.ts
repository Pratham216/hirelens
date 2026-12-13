import type { PipelineStage } from "mongoose";
import {
  TALENT_POOL_MIN_PHONE_DIGITS,
  TALENT_POOL_PHONE_FIELD_PATHS,
} from "../constants/talent-pool-identity.constants";

const PHONE_STRIP_CHARS = [
  " ",
  "-",
  "+",
  "(",
  ")",
  "/",
  ".",
  ",",
  "\t",
] as const;

function stripNonDigitChars(inputExpr: unknown): unknown {
  let expr: unknown = inputExpr;
  for (const ch of PHONE_STRIP_CHARS) {
    expr = { $replaceAll: { input: expr, find: ch, replacement: "" } };
  }
  return expr;
}

function firstNonEmptyStringExpr(paths: readonly string[]): unknown {
  let expr: unknown = "";
  for (let i = paths.length - 1; i >= 0; i--) {
    expr = { $ifNull: [paths[i], expr] };
  }
  return {
    $trim: {
      input: { $toString: expr },
    },
  };
}

function phoneIdentityKeyExpr(): unknown {
  const phoneDigits = stripNonDigitChars(
    firstNonEmptyStringExpr(
      TALENT_POOL_PHONE_FIELD_PATHS.map((path) => `$${path}`)
    )
  );
  return {
    $let: {
      vars: { phoneDigits },
      in: {
        $cond: [
          {
            $gte: [
              { $strLenCP: "$$phoneDigits" },
              TALENT_POOL_MIN_PHONE_DIGITS,
            ],
          },
          { $concat: ["phone:", "$$phoneDigits"] },
          null,
        ],
      },
    },
  };
}

export function buildTalentPoolIdentityKeyStages(): PipelineStage[] {
  return [
    {
      $addFields: {
        talentPoolIdentityKey: {
          $cond: [
            {
              $gt: [{ $strLenCP: { $ifNull: ["$emailLower", ""] } }, 0],
            },
            { $concat: ["email:", "$emailLower"] },
            {
              $let: {
                vars: {
                  emailNorm: {
                    $trim: {
                      input: {
                        $toLower: {
                          $toString: { $ifNull: ["$email", ""] },
                        },
                      },
                    },
                  },
                },
                in: {
                  $cond: [
                    { $gt: [{ $strLenCP: "$$emailNorm" }, 0] },
                    { $concat: ["email:", "$$emailNorm"] },
                    phoneIdentityKeyExpr(),
                  ],
                },
              },
            },
          ],
        },
      },
    },
    {
      $match: {
        talentPoolIdentityKey: { $ne: null },
      },
    },
  ];
}

