import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <Logo />
      <Image src="/products/hamper-diwali-delight-box.jpg" alt="" width={220} height={220} className="mt-8 w-48 -rotate-6 rounded-lg shadow-level-2" />
      <p className="label-caps mt-6 text-muted-ink">Error 404</p>
      <h1 className="mt-2 display-lg">This jar is empty</h1>
      <p className="mt-3 max-w-md text-muted-ink">The page you&apos;re looking for has moved or never existed. But our masalas, snacks and dry fruits are right where you left them.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonVariants({ size: "lg" })}>Back to home</Link>
        <Link href="/shop" className={buttonVariants({ size: "lg", variant: "outline" })}>Browse the shop</Link>
      </div>
    </div>
  );
}
