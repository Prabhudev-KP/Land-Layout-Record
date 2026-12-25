import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'Land Layout Record | Reference workspace',description:'India-first private land layout visualization and plot management'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
