import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap page">
      <div className="blank">
        <h1>هذه الصفحة غير موجودة</h1>
        <Link className="btn" href="/">العودة إلى الرئيسية</Link>
      </div>
    </main>
  );
}
