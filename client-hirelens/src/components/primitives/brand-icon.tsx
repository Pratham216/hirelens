import { LinkedInIcon } from "@hirelens/ui/icons/linked-in-icon";
import type React from "react";
import { BriefcaseIcon, CalendarIcon } from "../actions/icon-action";
import { FacebookIcon, InstagramIcon } from "../actions/icon-brand";

type BrandIconName =
  | "linkedin"
  | "facebook"
  | "instagram"
  | "briefcase"
  | "calendar";

export interface BrandIconProps {
  name: BrandIconName;
  width?: number;
  height?: number;
}

export const BrandIcon: React.FC<BrandIconProps> = ({
  name,
  width = 20,
  height = 20,
}) => {
  switch (name) {
    case "linkedin":
      return <LinkedInIcon height={height} width={width} />;
    case "facebook":
      return <FacebookIcon height={height} width={width} />;
    case "instagram":
      return <InstagramIcon height={height} width={width} />;
    case "briefcase":
      return <BriefcaseIcon height={height} width={width} />;
    case "calendar":
      return <CalendarIcon height={height} width={width} />;
    default:
      return null;
  }
};
