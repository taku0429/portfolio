import { PageHero } from "@/app/_components/PageHero";
import { Reveal } from "@/app/_components/Reveal";

export default function PrivacyPage() {
  return (
    <section className="grid gap-6">
      <PageHero
        kicker="Privacy"
        title="プライバシーポリシー"
        description="当サイトにおける個人情報の取り扱いについて"
        variant="plain"
      />

      <Reveal className="rounded-2xl border border-black/10 bg-white p-6 text-sm leading-7 text-black/70 shadow-sm dark:border-white/10 dark:bg-black dark:text-white/70 sm:p-8">
        <div className="grid gap-6">
          <section className="grid gap-2">
            <h2 className="text-base font-semibold text-black dark:text-white">
              取得する情報
            </h2>
            <ul className="list-inside list-disc">
              <li>お問い合わせフォームに入力されたお名前、メールアドレス、件名、本文</li>
              <li>スパム対策/不正防止のためのアクセス情報（IPのハッシュ等）</li>
            </ul>
          </section>

          <section className="grid gap-2">
            <h2 className="text-base font-semibold text-black dark:text-white">
              利用目的
            </h2>
            <ul className="list-inside list-disc">
              <li>お問い合わせへの回答</li>
              <li>必要な連絡（確認事項・追加情報の依頼など）</li>
              <li>不正利用・スパム送信の防止</li>
            </ul>
          </section>

          <section className="grid gap-2">
            <h2 className="text-base font-semibold text-black dark:text-white">
              管理と第三者提供
            </h2>
            <p>
              取得した情報は適切に管理し、法令に基づく場合を除き、本人の同意なく第三者へ提供しません。
            </p>
          </section>

          <section className="grid gap-2">
            <h2 className="text-base font-semibold text-black dark:text-white">
              お問い合わせ
            </h2>
            <p>
              個人情報の取り扱いに関するお問い合わせは、サイト内のContactフォームよりご連絡ください。
            </p>
          </section>
        </div>
      </Reveal>
    </section>
  );
}

