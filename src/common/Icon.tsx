interface IconProps {
  name: string;
  className?: string;
}

function Icon({ name, className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} fill="none">
      <use href={`/icons.svg#${name}`} />
    </svg>
  );
}

export default Icon;