import { Fragment, type JSX } from "react";
import { Tooltip } from "./Tooltip";
import { buffMeta, getBuffLabelToKeyMap } from "./buff-meta";
import { curseCardDefinitions, statusCardDefinitions } from "@/game/data";
import { i18n } from "@/lib/i18n";
import {
  localizeCardDescription,
  localizeCardName,
} from "@/lib/i18n/card-text";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** A card named in a text (« Hébété ») explains itself, like a status does. */
export function parseDescriptionWithTooltips(description: string): JSX.Element {
  const parts = description.split(/(« [^»]+ »)/);
  if (parts.length === 1) return parseStatuses(description);
  return (
    <>
      {parts.map((part, i) => {
        const named = [...statusCardDefinitions, ...curseCardDefinitions].find(
          (card) => part === `« ${localizeCardName(card, i18n.t)} »`
        );
        if (!named) return <Fragment key={i}>{parseStatuses(part)}</Fragment>;
        return (
          <Tooltip
            key={i}
            content={
              <span>
                <span className="font-bold">
                  {localizeCardName(named, i18n.t)}
                </span>
                <br />
                {localizeCardDescription(named, i18n.t)}
              </span>
            }
          >
            <span className="cursor-help font-semibold underline decoration-dotted underline-offset-2">
              {part}
            </span>
          </Tooltip>
        );
      })}
    </>
  );
}

/** Words of the rules that only a few cards use, in French and in English. */
const KEYWORDS = {
  ARCHIVE: /^archiv/i,
  PROPAGATE: /^(propage|spread)/i,
} as const;
const KEYWORD_PATTERN =
  /(?<!\p{L})(archiv(?:er|ées|ée|és|é|es|ed|ing|e)|propage|spread)(?!\p{L})/giu;

function parseKeywords(text: string): JSX.Element {
  return (
    <>
      {text.split(KEYWORD_PATTERN).map((part, i) => {
        const keyword = Object.entries(KEYWORDS).find(
          ([, pattern]) => i % 2 === 1 && pattern.test(part)
        )?.[0];
        if (!keyword) return <Fragment key={i}>{part}</Fragment>;
        return (
          <Tooltip
            key={i}
            content={
              <span>
                <span className="font-bold">
                  {i18n.t(`keyword.${keyword}.label`)}
                </span>
                <br />
                {i18n.t(`keyword.${keyword}.description`)}
              </span>
            }
          >
            <span className="cursor-help font-semibold underline decoration-dotted underline-offset-2">
              {part}
            </span>
          </Tooltip>
        );
      })}
    </>
  );
}

function parseStatuses(description: string): JSX.Element {
  const buffLabelToKey = getBuffLabelToKeyMap();
  const labels = Object.keys(buffLabelToKey);

  if (labels.length === 0) {
    return parseKeywords(description);
  }

  const buffRegex = new RegExp(`(${labels.map(escapeRegex).join("|")})`, "g");
  const parts = description.split(buffRegex);

  return (
    <>
      {parts.map((part, i) => {
        const buffKey = buffLabelToKey[part];
        if (!buffKey) return <span key={i}>{parseKeywords(part)}</span>;

        const meta = buffMeta[buffKey];
        if (!meta) return <span key={i}>{part}</span>;

        const label = meta.label();
        const helpText = meta.description(1);

        return (
          <Tooltip
            key={i}
            content={
              <span>
                <span className="font-bold">{label}</span>
                <br />
                {helpText}
              </span>
            }
          >
            <span
              className={`cursor-help rounded px-0.5 font-semibold ${meta.color}`}
            >
              {part}
            </span>
          </Tooltip>
        );
      })}
    </>
  );
}
