import { Text, View } from "@react-pdf/renderer";
import { getSkillName } from "@/pdf/candidate-profile/get-skill-name.util";
import { pdfStyles } from "@/pdf/candidate-profile/pdf-styles";
import type { SkillItem } from "@/types/candidate-profile";

function getSkillKey(
  item: SkillItem & {
    short_form_of_skill?: string;
  }
): string {
  const skillName = getSkillName(item).trim();
  const base =
    skillName || item.skill || item.keyword || item.name || "unknown";
  return `${base}:${item.criteria ?? ""}:${item.priority ?? ""}`;
}

export function renderSkillCategory(
  title: string,
  skills: { exceeds?: SkillItem[]; meets?: SkillItem[]; notMeet?: SkillItem[] }
) {
  return (
    <View style={pdfStyles.skillCategory}>
      <Text style={pdfStyles.skillCategoryTitle}>{title}</Text>
      <View style={pdfStyles.skillGrid}>
        <View style={pdfStyles.skillColumn}>
          <Text
            style={[
              pdfStyles.skillColumnTitle,
              { color: "#008c45", backgroundColor: "#f0fdf4" },
            ]}
          >
            EXCEEDS
          </Text>
          <View style={pdfStyles.skillList}>
            {skills?.exceeds?.length === 0 ? (
              <Text style={pdfStyles.skillItem}>N/A</Text>
            ) : (
              skills?.exceeds?.map((item: SkillItem) => (
                <Text key={getSkillKey(item)} style={pdfStyles.skillItem}>
                  • {getSkillName(item)}
                </Text>
              ))
            )}
          </View>
        </View>

        <View style={pdfStyles.skillColumn}>
          <Text
            style={[
              pdfStyles.skillColumnTitle,
              { color: "#2f49e0", backgroundColor: "#eef1ff" },
            ]}
          >
            MEETS
          </Text>
          <View style={pdfStyles.skillList}>
            {skills?.meets?.length === 0 ? (
              <Text style={pdfStyles.skillItem}>N/A</Text>
            ) : (
              skills?.meets?.map((item: SkillItem) => (
                <Text key={getSkillKey(item)} style={pdfStyles.skillItem}>
                  • {getSkillName(item)}
                </Text>
              ))
            )}
          </View>
        </View>

        <View style={pdfStyles.skillColumn}>
          <Text
            style={[
              pdfStyles.skillColumnTitle,
              { color: "#c20000", backgroundColor: "#fef2f2" },
            ]}
          >
            DOES NOT MEET
          </Text>
          <View style={pdfStyles.skillList}>
            {skills?.notMeet?.length === 0 ? (
              <Text style={pdfStyles.skillItem}>N/A</Text>
            ) : (
              skills?.notMeet?.map((item: SkillItem) => (
                <Text key={getSkillKey(item)} style={pdfStyles.skillItem}>
                  • {getSkillName(item)}
                </Text>
              ))
            )}
          </View>
        </View>
      </View>
    </View>
  );
}
