/**
 * Typography Design System
 * 
 * Centralized typography constants using CSS variables for consistency
 * across the entire application. These classes support:
 * - Dark mode
 * - High contrast mode
 * - Font size scaling for accessibility
 */

export const Typography = {
  // ========== PAGE LEVEL ==========
  PageTitle: "text-[length:var(--font-size-3xl,1.875rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-tight,1.25)] tracking-[var(--tracking-tight,-0.025em)] text-brand-blue dark:text-white",
  
  // ========== SECTIONS ==========
  SectionTitle: "text-[length:var(--font-size-2xl,1.5rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-snug,1.375)] text-brand-blue dark:text-white",
  SectionSubtitle: "text-[length:var(--font-size-xl,1.25rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-snug,1.375)] text-brand-blue dark:text-white",
  SectionDescription: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-relaxed,1.625)] text-muted-foreground",
  SectionDescriptionSmall: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  
  // ========== CARDS ==========
  CardTitle: "text-[length:var(--font-size-xl,1.25rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-snug,1.375)] text-brand-blue dark:text-white",
  CardTitleSmall: "text-[length:var(--font-size-lg,1.125rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-snug,1.375)] text-brand-blue dark:text-white",
  CardDescription: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  CardLabel: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-muted-foreground uppercase tracking-[var(--tracking-wide,0.025em)]",
  
  // ========== HEADINGS ==========
  H1: "text-[length:var(--font-size-3xl,1.875rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-tight,1.25)] text-foreground",
  H2: "text-[length:var(--font-size-2xl,1.5rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-snug,1.375)] text-foreground",
  H3: "text-[length:var(--font-size-xl,1.25rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-snug,1.375)] text-foreground",
  H4: "text-[length:var(--font-size-lg,1.125rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
  H5: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
  H6: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
  
  // ========== BODY TEXT ==========
  BodyXLarge: "text-[length:var(--font-size-xl,1.25rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-relaxed,1.625)] text-foreground",
  BodyLarge: "text-[length:var(--font-size-lg,1.125rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-relaxed,1.625)] text-foreground",
  Body: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-foreground",
  BodySmall: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-foreground",
  BodyXSmall: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-foreground",
  
  // ========== BODY TEXT - MUTED ==========
  BodyMuted: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  BodySmallMuted: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  BodyXSmallMuted: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  
  // ========== LABELS & INPUTS ==========
  Label: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
  LabelSmall: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
  LabelXSmall: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
  Helper: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  HelperXSmall: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  Placeholder: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground opacity-60",
  Caption: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  
  // ========== TABLES ==========
  TableHeader: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-normal,1.5)] text-muted-foreground uppercase tracking-[var(--tracking-wide,0.025em)]",
  TableCell: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-foreground",
  TableCellMuted: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  TableCellBold: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-normal,1.5)] text-foreground",
  
  // ========== BUTTONS ==========
  ButtonLarge: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)]",
  Button: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)]",
  ButtonSmall: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)]",
  
  // ========== BADGES & CHIPS ==========
  Badge: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-tight,1.25)] uppercase tracking-[var(--tracking-wide,0.025em)]",
  BadgeRegular: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-tight,1.25)]",
  BadgeLarge: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-tight,1.25)]",
  
  // ========== ACCORDION ==========
  AccordionTitle: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
  AccordionContent: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-relaxed,1.625)] text-muted-foreground",
  
  // ========== DIALOGS & MODALS ==========
  DialogTitle: "text-[length:var(--font-size-2xl,1.5rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-snug,1.375)] text-brand-blue dark:text-white",
  DialogDescription: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  ModalTitle: "text-[length:var(--font-size-xl,1.25rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-snug,1.375)] text-foreground",
  ModalDescription: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  
  // ========== TOOLTIPS & POPOVERS ==========
  Tooltip: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-white",
  PopoverTitle: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-normal,1.5)] text-foreground",
  PopoverText: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  
  // ========== NAVIGATION ==========
  NavLink: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)]",
  NavLinkActive: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-normal,1.5)]",
  BreadcrumbLink: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground hover:text-foreground",
  BreadcrumbCurrent: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
  
  // ========== SPECIAL ELEMENTS ==========
  Code: "text-[length:var(--font-size-sm,0.875rem)] font-mono leading-[var(--line-height-normal,1.5)] bg-muted px-1 py-0.5 rounded",
  CodeBlock: "text-[length:var(--font-size-sm,0.875rem)] font-mono leading-[var(--line-height-relaxed,1.625)]",
  Link: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-brand-teal hover:text-brand-teal/80 underline-offset-4 hover:underline",
  LinkSmall: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-brand-teal hover:text-brand-teal/80 underline-offset-4 hover:underline",
  LinkBold: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-brand-teal hover:text-brand-teal/80 underline-offset-4 hover:underline",
  
  // ========== PRICING & NUMBERS ==========
  PriceDisplay: "text-[length:var(--font-size-4xl,2.25rem)] font-[number:var(--font-weight-bold,700)] leading-[var(--line-height-tight,1.25)] text-brand-blue dark:text-white",
  PriceDisplayLarge: "text-[length:var(--font-size-4xl,2.25rem)] font-[number:var(--font-weight-bold,700)] leading-[var(--line-height-tight,1.25)] text-brand-blue dark:text-white",
  PriceDisplayMedium: "text-[length:var(--font-size-3xl,1.875rem)] font-[number:var(--font-weight-bold,700)] leading-[var(--line-height-tight,1.25)] text-brand-blue dark:text-white",
  PriceDisplaySmall: "text-[length:var(--font-size-2xl,1.5rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-tight,1.25)] text-brand-blue dark:text-white",
  PricePeriod: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  PriceSavings: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-green-600 dark:text-green-400",
  
  // ========== STATISTICS & METRICS ==========
  StatValue: "text-[length:var(--font-size-3xl,1.875rem)] font-[number:var(--font-weight-bold,700)] leading-[var(--line-height-tight,1.25)] text-brand-blue dark:text-white",
  StatLabel: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-muted-foreground",
  MetricValue: "text-[length:var(--font-size-2xl,1.5rem)] font-[number:var(--font-weight-semibold,600)] leading-[var(--line-height-tight,1.25)] text-foreground",
  MetricLabel: "text-[length:var(--font-size-xs,0.75rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-muted-foreground uppercase tracking-[var(--tracking-wide,0.025em)]",
  
  // ========== LISTS ==========
  ListItem: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-relaxed,1.625)] text-foreground",
  ListItemSmall: "text-[length:var(--font-size-sm,0.875rem)] font-[number:var(--font-weight-normal,400)] leading-[var(--line-height-normal,1.5)] text-foreground",
  ListItemBold: "text-[length:var(--font-size-base,1rem)] font-[number:var(--font-weight-medium,500)] leading-[var(--line-height-normal,1.5)] text-foreground",
};

/**
 * Usage Example:
 * 
 * import { Typography } from './ui/typography';
 * 
 * <h1 className={Typography.PageTitle}>Welcome to Ablefield</h1>
 * <p className={Typography.SectionDescription}>
 *   Your web accessibility compliance solution
 * </p>
 */
