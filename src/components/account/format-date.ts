const dateFormatter = new Intl.DateTimeFormat("en-PK", {
  dateStyle: "medium",
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}
