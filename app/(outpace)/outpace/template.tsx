export default function Template({ children }: { children: React.ReactNode }) {
  return <><div className="baton" aria-hidden /><div>{children}</div></>;
}
