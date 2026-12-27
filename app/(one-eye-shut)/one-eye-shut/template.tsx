/** A new page opens like an eye. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <>{children}<div className="blink" aria-hidden="true"><i /><i /></div></>;
}
