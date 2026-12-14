import { useState } from "react";

import { formatTripDates, type Trip } from "../../lib/trips";
import { SignupModal } from "./signup-modal";
import { TripSlideDeck } from "./trip-slide-deck";
import { useLocale } from "./locale-provider";

const pad = (n: number) => String(n).padStart(2, "0");

/** "12 days" becomes a big 12 and a small "days"; anything else stays whole. */
function splitHeadline(value: string): { big: string; rest: string } | null {
  const match = /^(\d+)\s*(.*)$/.exec(value.trim());
  if (!match) return null;
  return { big: match[1], rest: match[2] };
}

export function TripsAccordion({ trips }: { trips: Trip[] }) {
  const { t } = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);
  const [modalTrip, setModalTrip] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (trips.length === 0) {
    return <p className="face-mono pt-10 text-steel">{t("tripsEmpty")}</p>;
  }

  return (
    <div>
      <ul className="space-y-14 pt-14">
        {trips.map((trip, tripIndex) => {
          const isOpen = openId === trip.id;
          const panelId = `trip-panel-${trip.id}`;
          const buttonId = `trip-trigger-${trip.id}`;

          // Seed order is Length, Group, Grade. The first spec is the headline cell,
          // the rest sit beside it. The last one takes whatever width is left in the row.
          const [lead, ...others] = trip.specs;
          const headline = lead ? splitHeadline(lead.value) : null;
          const lastSpan = others.length ? 12 - ((others.length - 1) % 3) * 3 - 3 : 3;

          return (
            <li key={trip.id} className="trip-card">
              <div
                className="trip-row group relative"
                onMouseEnter={() => setHoveredId(trip.id)}
                onMouseLeave={() => setHoveredId((current) => (current === trip.id ? null : current))}
              >
                {/* Whole block is the toggle: index strip, photo slide and title. */}
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : trip.id)}
                  className="absolute inset-0 z-20 h-full w-full cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-ivory"
                >
                  <span className="sr-only">
                    {isOpen ? t("tripClose", { name: trip.name }) : t("tripOpen", { name: trip.name })}
                  </span>
                </button>

                <div className="pointer-events-none flex items-stretch justify-between border-b-[3px] border-ivory">
                  <span dir="ltr" className="face-mono px-4 py-3 text-ivory sm:px-6">
                    {pad(tripIndex + 1)} / {pad(trips.length)}
                  </span>
                  <span
                    className={`face-mono flex items-center gap-4 border-s-[3px] border-ivory px-4 py-3 transition-colors duration-100 sm:px-6 ${
                      isOpen ? "bg-ivory text-navy" : "bg-clay text-[#14100d] group-hover:bg-ivory"
                    }`}
                  >
                    {isOpen ? t("close") : t("details")}
                    <span
                      aria-hidden
                      className={`relative block h-4 w-4 transition-transform duration-150 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      <span className="absolute left-1/2 top-0 h-4 w-[3px] -translate-x-1/2 bg-current" />
                      <span className="absolute left-0 top-1/2 h-[3px] w-4 -translate-y-1/2 bg-current" />
                    </span>
                  </span>
                </div>

                <div className="pointer-events-none">
                  <TripSlideDeck
                    images={trip.gallery}
                    name={trip.name}
                    route={trip.route}
                    dates={trip.dates}
                    stops={trip.stops}
                    shadow={trip.shadow}
                    shadowReach={trip.shadowReach}
                    paused={hoveredId === trip.id}
                  />
                </div>
              </div>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                inert={!isOpen}
                className="grid transition-[grid-template-rows] duration-300 ease-out"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <div className="border-t-[3px] border-ivory">
                    <section className="trip-facts">
                      <div className="trip-cell trip-cell--dest">
                        <span className="face-mono text-steel">{t("destination")}</span>
                        <p className="trip-value">
                          <bdi>{trip.destination}</bdi>
                        </p>
                      </div>

                      <div className="trip-cell trip-cell--dates">
                        <span className="face-mono text-steel">{t("dates")}</span>
                        <p dir="ltr" className="trip-value text-start">
                          {formatTripDates(trip.dates)}
                        </p>
                      </div>

                      {lead ? (
                        <div className="trip-cell trip-cell--days">
                          {headline ? (
                            <>
                              <span className="trip-big">{headline.big}</span>
                              <span className="face-mono">{headline.rest || lead.label}</span>
                            </>
                          ) : (
                            <span className="flex flex-col">
                              <span className="face-mono">{lead.label}</span>
                              <span className="trip-value">
                                <bdi>{lead.value}</bdi>
                              </span>
                            </span>
                          )}
                        </div>
                      ) : null}

                      {others.map((spec, specIndex) => (
                        <div
                          key={spec.label}
                          className="trip-cell trip-cell--spec"
                          style={
                            { "--span": specIndex === others.length - 1 ? lastSpan : 3 } as React.CSSProperties
                          }
                        >
                          <span className="face-mono text-steel">{spec.label}</span>
                          <p className="trip-value">
                            <bdi>{spec.value}</bdi>
                          </p>
                        </div>
                      ))}
                    </section>

                    <p className="face-display max-w-none border-b-[3px] border-ivory p-6 text-[clamp(1.25rem,2.6vw,1.75rem)] font-medium leading-[1.3] text-ivory [text-wrap:balance]">
                      {trip.summary}
                    </p>

                    <section className="trip-lists">
                      <div className="trip-list trip-list--in">
                        <h3 className="trip-list-head face-mono">
                          <span>{t("including")}</span>
                          <span dir="ltr">{pad(trip.included.length)}</span>
                        </h3>
                        <ul>
                          {trip.included.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="trip-list trip-list--out">
                        <h3 className="trip-list-head face-mono">
                          <span>{t("notIncluding")}</span>
                          <span dir="ltr">{pad(trip.notIncluded.length)}</span>
                        </h3>
                        <ul>
                          {trip.notIncluded.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </section>

                    <footer className="flex flex-col gap-5 bg-[#2f4250] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                      <span className="face-mono flex items-center gap-3 text-ivory">
                        <span aria-hidden className="block h-3 w-3 bg-clay" />
                        {t("groupCap")}
                      </span>
                      <button type="button" onClick={() => setModalTrip(trip.id)} className="brut-btn">
                        {t("signUp")}
                      </button>
                    </footer>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <SignupModal tripId={modalTrip} trips={trips} onClose={() => setModalTrip(null)} />
    </div>
  );
}
