export default function IndonesianLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Give every Indonesian route a server-rendered language boundary.
  return (
    <div lang="id" className="contents">
      {children}
    </div>
  );
}
