export default function LoginLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
    <main style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        {children}
    </main>
    );
}