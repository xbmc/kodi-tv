import React from "react";
import ReactMarkdown from "react-markdown";
import { DefaultLayout } from "./Layout";
import { DownloadList } from "./DownloadList";
import { Card } from "./Card";
import type { Sponsor } from "../hooks/Sponsors";
import type { Distribution } from "../hooks/DistributionList";
import type { Merch } from "../hooks/StoreList";
import {
  AboutDisclaimer,
  AboutGallery,
  AboutContactNote,
  AboutOfficialRemotes,
  ContributeGallery,
  CtaButtonInternal,
  DownloadNotice,
  SponsorList,
} from "./SectionWidgets";
import { StoreCta } from "./StoreCta";

function PreviewNoticeCard(props: {
  section: "downloadlist" | "sponsors" | "store-cta";
}) {
  return (
    <Card>
      <h3 className="text-2xl font-bold">No Live Preview</h3>
      <p>The {props.section} component is not available in Live Preview.</p>
    </Card>
  );
}

export type WidgetImages = Record<string, string>;

const SECTION_MARKER = "x-section-x";

/** Splits a page body on section markers, the way Page renders it. */
export function splitSections(body: string): string[] {
  return body.split(SECTION_MARKER);
}

/** True when the page body embeds the named dynamic section. */
export function hasSection(body: string, name: string): boolean {
  const wanted = name.trim().toLowerCase();
  return splitSections(body).some(s => s.trim().toLowerCase() === wanted);
}

interface DynamicData {
  sponsors: Sponsor[];
  distributions: Distribution[];
  storeItems: Merch[];
}

function DynamicSection(props: {
  preview: any;
  section: string | number;
  data: DynamicData;
  widgetImages: WidgetImages;
}) {
  let storeCta = <StoreCta items={props.data.storeItems} />;
  let dlcomponent = <DownloadList items={props.data.distributions} />;
  let spcomponent = <SponsorList sponsors={props.data.sponsors} />;
  if (props.preview) {
    storeCta = <PreviewNoticeCard section="store-cta" />;
    dlcomponent = <PreviewNoticeCard section="downloadlist" />;
    spcomponent = <PreviewNoticeCard section="sponsors" />;
  }
  let sections = {
    "store-cta": storeCta,
    downloadlist: dlcomponent,
    sponsors: spcomponent,
    aboutdisclaimer: <AboutDisclaimer />,
    aboutgallery: <AboutGallery images={props.widgetImages} />,
    contactnote: <AboutContactNote />,
    contributegallery: <ContributeGallery />,
    downloadnotice: <DownloadNotice />,
    officialremotes: <AboutOfficialRemotes images={props.widgetImages} />,
    otherwaystohelp: (
      <CtaButtonInternal url="/contribute" buttontext="Other Ways to Help" />
    ),
    jointheteam: (
      <CtaButtonInternal url="/contribute/developers" buttontext="Join the Team" />
    ),
    visitsponsoring: (
      <CtaButtonInternal
        url="/about/sponsors"
        buttontext="Learn More About Sponsoring Kodi"
      />
    ),
  };
  let section = sections[props.section];
  if (section == undefined) {
    section = "";
  }
  return section;
}

export default function Page(props: {
  onePage: any;
  preview?: boolean;
  data: DynamicData;
  widgetImages?: WidgetImages;
}) {
  let onePage = props.onePage;
  let preview = false;
  if (props.preview != undefined) {
    preview = props.preview;
  }
  const images = props.widgetImages ?? {};

  // Replace /images/ paths in markdown with optimized URLs
  let rawBody = onePage.rawMarkdownBody;
  for (const [name, url] of Object.entries(images)) {
    rawBody = rawBody.replaceAll(`/images/${name}.webp`, url);
  }

  let content = splitSections(rawBody);
  return (
    <DefaultLayout frontmatter={onePage.frontmatter} preview={preview}>
      {content.map((section: string, index: any) => {
        return section.trim().split(" ").length > 1 ? (
          <div
            key={section.trim().toLowerCase()}
            className="pb-6 prose prose-blue max-w-none"
          >
            <ReactMarkdown>{section}</ReactMarkdown>
          </div>
        ) : (
          <DynamicSection
            key={section.trim().toLowerCase()}
            section={section.trim().toLowerCase()}
            preview={preview}
            data={props.data}
            widgetImages={images}
          />
        );
      })}
    </DefaultLayout>
  );
}
