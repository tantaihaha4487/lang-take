import Link from 'next/link';

export default function NavBar() {
    return (
        <div className="navbar bg-base-100/80 backdrop-blur-sm absolute top-0 w-full z-50">
            <div className="flex-1">
                <Link href="/" className="btn btn-ghost text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    LangTake
                </Link>
            </div>
            <div className="flex-none">
                <ul className="menu menu-horizontal px-1">
                    <li><Link href="/">Camera</Link></li>
                    <li><Link href="/album">Album</Link></li>
                </ul>
            </div>
        </div>
    );
}
