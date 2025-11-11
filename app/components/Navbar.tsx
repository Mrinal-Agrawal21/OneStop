import Link from "next/link";
export default function Navbar(){
    return(
        <div className="justify-around h-screen items-start px-2  hidden md:flex-col md:flex">
            <Link href="/">
                Home
            </Link>
            <Link href="/admin">
                TodoList
            </Link>
            <Link href="/admin">
                Personal Note taker
            </Link>
            <Link href="/admin">
                Finance Tracker
            </Link>
            <Link href="/admin">
                Project Mannager
            </Link>
        </div>
    )
}