// A round badge with the person's initials, for example "Sara Khan" -> "SK".
// size: "" (normal), "sm" or "lg".  solid: use the purple gradient background.
export default function Avatar({ name = "", size = "", solid = false }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?";

  const classes = ["avatar", size, solid ? "solid" : ""].filter(Boolean).join(" ");

  return (
    <span className={classes} aria-hidden="true">
      {initials}
    </span>
  );
}
