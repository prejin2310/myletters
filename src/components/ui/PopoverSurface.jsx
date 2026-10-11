export default function PopoverSurface({ as: Tag = "div", className = "", children, ...props }) {
  return <Tag className={`ui-popover-surface ${className}`} {...props}>{children}</Tag>;
}
