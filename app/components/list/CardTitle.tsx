type Props = {
  href: string;
  label: string;
};
export const CardTitle = ({ href, label }: Props) => (
  <a
    href={href}
    className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent text-lg hover:from-indigo-100 hover:to-slate-100 transition-all"
  >
    {label}
  </a>
);
