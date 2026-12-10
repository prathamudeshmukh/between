const PLACEHOLDER = /\{(\w+)\}/g;
const NUMBER_FORMAT = new Intl.NumberFormat('en-US');

export type CaptionValues = Readonly<Record<string, string | number>>;

export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

export function fillTemplate(template: string, values: CaptionValues): string {
  return template.replace(PLACEHOLDER, (_, key: string) => {
    const value = values[key];
    if (value === undefined) throw new Error(`Caption value "${key}" is missing`);
    return typeof value === 'number' ? formatNumber(value) : value;
  });
}
