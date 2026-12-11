import React from "react";
import { DefaultLayout } from "./Layout";
import ReleasesTabs from "./ReleasesTabs";
import { BannerSlot } from "./BannerSlot";

function Distribution(props) {
  const dist = props.dist;
  const bannerTags = props.bannerTags ?? {};
  const hasSidebar = Boolean(bannerTags.sidebar);
  let preview = false;
  if (props.preview != undefined) {
    preview = props.preview;
  }
  let frontmatter = {
    title: "Downloads for " + dist.name,
    breadcrumbs: dist.name + " | Downloads",
  };

  return (
    <DefaultLayout frontmatter={frontmatter} preview={preview}>
      <BannerSlot
        placement="leaderboard"
        tag={bannerTags.leaderboard}
        className="mb-6 hidden lg:block"
      />
      <div
        className={
          hasSidebar
            ? "grid grid-cols-1 gap-6 2xl:grid-cols-[minmax(0,1fr)_340px]"
            : undefined
        }
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="col-span-1 md:col-span-2">
            <img
              width="150"
              height="150"
              alt={dist.name + " logo"}
              src={dist.icon}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="col-span-1 md:col-span-10">
            <span className="prose prose-blue">
              If you need extra help, checkout our{" "}
              <a href={dist.howto}>"How To" Guide</a> for {dist.name}.
            </span>
            <ReleasesTabs platform={dist.name} releases={dist.releases} />
            <BannerSlot
              placement="inline"
              tag={bannerTags.inline}
              className={hasSidebar ? "mt-8 2xl:hidden" : "mt-8"}
            />
          </div>
        </div>
        {hasSidebar && (
          <aside className="hidden 2xl:block">
            <BannerSlot
              placement="sidebar"
              tag={bannerTags.sidebar}
              className="sticky top-6"
            />
          </aside>
        )}
      </div>
    </DefaultLayout>
  );
}

export { Distribution };
