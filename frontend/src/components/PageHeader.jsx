export default function PageHeader({ title, subtitle }) {
  return <header className="mb-6"><h1 className="page-title">{title}</h1><p className="page-subtitle">{subtitle}</p></header>;
}
