import { Badge } from "../../ui/badge";
import { categoryStyles, categoryLabels } from "../data";

interface CategoryTagProps {
  category: string;
}

export function CategoryTag({ category }: CategoryTagProps) {
  return (
    <Badge
      variant='outline'
      className={`text-xs ${categoryStyles[category] || ""}`}
    >
      {categoryLabels[category] || category}
    </Badge>
  );
}
