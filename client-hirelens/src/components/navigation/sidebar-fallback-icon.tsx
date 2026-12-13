import {
  Briefcase,
  FileText,
  Home,
  Users,
} from "lucide-react";
import type React from "react";

interface SidebarFallbackIconProps {
  itemId: string;
}

const SidebarFallbackIcon: React.FC<SidebarFallbackIconProps> = ({
  itemId,
}) => {
  if (itemId === "jobs") {
    return <Briefcase size={24} />;
  }
  if (itemId === "talent-pool") {
    return <Users size={24} />;
  }
  if (itemId === "skill-based-jd") {
    return <FileText size={24} />;
  }
  return <Home size={24} />;
};

export { SidebarFallbackIcon };
