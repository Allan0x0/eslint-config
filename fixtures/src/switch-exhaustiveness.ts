type Status = "open" | "closed";

export function label(status: Status): string {
  switch (status) {
    case "open":
      return "Open";
  }
}
