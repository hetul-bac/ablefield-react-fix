import { Github, type LucideIcon } from "lucide-react";
import { logoStyles } from "../data";

interface ConnectorLogoProps {
  logo: string;
  logoType: "image" | "text" | "icon";
  name: string;
  size?: "sm" | "md" | "lg";
}

const iconMap: Record<string, LucideIcon> = {
  github: Github,
};

export function ConnectorLogo({
  logo,
  logoType,
  name,
  size = "md",
}: ConnectorLogoProps) {
  const sizeClass =
    size === "lg" ? "h-16 w-16" : size === "sm" ? "h-8 w-8" : "h-12 w-12";

  if (logoType === "image") {
    return (
      <img
        src={logo}
        alt={name || "Connector logo"}
        className={`${sizeClass} object-contain`}
      />
    );
  }

  if (logoType === "icon") {
    const IconComponent = iconMap[logo];
    if (IconComponent) {
      const iconSize =
        size === "lg" ? "w-10 h-10" : size === "sm" ? "w-5 h-5" : "w-7 h-7";
      return (
        <div
          className={`${sizeClass} rounded-lg bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 flex items-center justify-center shrink-0`}
          aria-hidden
        >
          <IconComponent className={iconSize} />
        </div>
      );
    }
  }

  // Text-based logos with brand colors and styling
  const style = logoStyles[logo] || {
    bg: "bg-gray-200",
    text: "text-gray-700",
    content: "?",
  };

  return (
    <div
      className={`${sizeClass} rounded-lg ${style.bg} ${style.text} flex items-center justify-center font-bold text-lg shrink-0`}
    >
      {style.content}
    </div>
  );
}
