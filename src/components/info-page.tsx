import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { withYear, type InfoBlock, type InfoPage } from "@/content/info-pages";

function Blocks({ blocks, year }: { blocks: InfoBlock[]; year: number }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (block.kind === "list") {
          return (
            <ul key={index} className="mt-4 list-disc space-y-2 pl-6 marker:text-wine">
              {block.items.map((item) => (
                <li key={item} className="pl-1">{item}</li>
              ))}
            </ul>
          );
        }
        if (block.kind === "closing") {
          return (
            <p key={index} className="mt-10 font-serif text-h3 italic text-wine">
              <strong className="font-medium">{withYear(block.text, year)}</strong>
            </p>
          );
        }
        return (
          <p key={index} className="mt-4 text-base text-ink">
            {withYear(block.text, year)}
          </p>
        );
      })}
    </>
  );
}

export function InfoPageView({ page, year }: { page: InfoPage; year: number }) {
  return (
    <div className="wrap page">
      <div className="mx-auto max-w-[820px]">
        <nav aria-label="Đường dẫn">
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
            <li>
              <Link href="/" className="inline-flex min-h-[44px] items-center no-underline hover:text-ink hover:underline">
                Trang chủ
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">{page.breadcrumb}</li>
          </ol>
        </nav>

        <article aria-labelledby="tieu-de-trang" className="mt-4 max-md:mt-2">
          <header>
            <h1 id="tieu-de-trang" className="page-title">{page.heading}</h1>
            {page.intro.length > 0 ? (
              <div className="mt-6 text-lead text-muted [&_p]:mt-3 [&_p:first-child]:mt-0">
                <Blocks blocks={page.intro} year={year} />
              </div>
            ) : null}
          </header>

          {page.sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={section.id}
              className="mt-12 border-t border-line pt-10 max-md:mt-10 max-md:pt-8"
            >
              <h2 id={section.id} className="section-title">{section.heading}</h2>
              <Blocks blocks={section.blocks} year={year} />
              {section.children?.map((child) => (
                <section key={child.id} aria-labelledby={child.id} className="mt-8">
                  <h3 id={child.id} className="font-serif text-h3 font-normal">{child.heading}</h3>
                  <Blocks blocks={child.blocks} year={year} />
                </section>
              ))}
            </section>
          ))}

          {page.closing ? <Blocks blocks={[page.closing]} year={year} /> : null}
        </article>

        <div className="mt-14 border-t border-line pt-6">
          <Link href="/" className="link inline-flex min-h-[44px] items-center gap-2">
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
