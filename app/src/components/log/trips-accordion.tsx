import { useState } from "react";

import type { Trip } from "../../lib/trips";
import { SignupModal } from "./signup-modal";
import { TripSlideDeck } from "./trip-slide-deck";
import { useLocale } from "./locale-provider";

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
      <ul>
        {trips.map((trip) => {
          const isOpen = openId === trip.id;
          const panelId = `trip-panel-${trip.id}`;
          const buttonId = `trip-trigger-${trip.id}`;

          return (
            <li key={trip.id} className="border-t border-mist/20">
              <div
                className="trip-row group relative pb-8 pt-7"
                onMouseEnter={() => setHoveredId(trip.id)}
                onMouseLeave={() => setHoveredId((current) => (current === trip.id ? null : current))}
              >
                {/* Whole block is the toggle: meta row, photo slide and title. */}
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : trip.id)}
                  className="absolute inset-0 z-20 h-full w-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory"
                >
                  <span className="sr-only">
                    {isOpen ? t("tripClose", { name: trip.name }) : t("tripOpen", { name: trip.name })}
                  </span>
                </button>

                <div className="pointer-events-none mb-3 flex items-center justify-end gap-3">
                  <span className="face-mono flex items-center gap-3 text-steel transition-colors duration-200 group-hover:text-mist">
                    {isOpen ? t("close") : t("details")}
                    <span
                      aria-hidden
                      className={`relative block h-4 w-4 transition-transform duration-300 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      <span className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 bg-ivory/70" />
                      <span className="absolute left-0 top-1/2 h-px w-4 -translate-y-1/2 bg-ivory/70" />
                    </span>
                  </span>
                </div>

                <div className="pointer-events-none">
                  <TripSlideDeck
                    images={trip.gallery}
                    name={trip.name}
                    route={trip.route}
                    dates={trip.dates}
                    length={trip.specs[0]?.value ?? ""}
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
                className="grid transition-[grid-template-rows] duration-500 ease-out"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <div className="pb-10">
                    <div className="grid grid-cols-1 gap-8 border-t border-mist/20 pt-8 lg:grid-cols-12 lg:gap-12">
                      <div className="lg:col-span-4">
                        <p className="face-mono text-steel">{t("destination")}</p>
                        <p className="mt-2 text-ivory">{trip.destination}</p>

                        <p className="face-mono mt-7 text-steel">{t("dates")}</p>
                        <p className="mt-2 text-ivory">{trip.dates}</p>

                        {trip.stops.length ? (
                          <>
                            <p className="face-mono mt-7 text-steel">{t("stops")}</p>
                            <ul className="mt-3 flex flex-wrap gap-2">
                              {trip.stops.map((stop, index) => (
                                <li key={`${stop}-${index}`} className="stop-label">
                                  <span aria-hidden className="stop-label-mark" />
                                  {stop}
                                </li>
                              ))}
                            </ul>
                          </>
                        ) : null}

                        <dl className="mt-7 max-w-[280px]">
                          {trip.specs.map((spec) => (
                            <div
                              key={spec.label}
                              className="hairline flex items-baseline justify-between gap-4 py-3"
                            >
                              <dt className="face-mono text-mist">{spec.label}</dt>
                              <dd className="text-[0.95rem] text-ivory">{spec.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div className="lg:col-span-8">
                        <p className="max-w-[52ch] text-mist">{trip.summary}</p>

                        <div className="mt-9 grid grid-cols-1 gap-8 sm:grid-cols-2">
                          <div>
                            <p className="face-mono text-mist">{t("including")}</p>
                            <ul className="mt-3">
                              {trip.included.map((item) => (
                                <li
                                  key={item}
                                  className="hairline flex items-start gap-3 py-3 text-[0.95rem] text-ivory"
                                >
                                  <span
                                    aria-hidden
                                    className="mt-[0.45rem] block h-1.5 w-1.5 shrink-0 bg-clay"
                                  />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <p className="face-mono text-steel">{t("notIncluding")}</p>
                            <ul className="mt-3">
                              {trip.notIncluded.map((item) => (
                                <li
                                  key={item}
                                  className="hairline flex items-start gap-3 py-3 text-[0.95rem] text-mist"
                                >
                                  <span
                                    aria-hidden
                                    className="mt-[0.45rem] block h-1.5 w-1.5 shrink-0 border border-mist/40"
                                  />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="mt-9 flex flex-wrap items-center gap-6">
                          <button
                            type="button"
                            onClick={() => setModalTrip(trip.id)}
                            className="face-mono bg-ivory px-7 py-4 text-navy transition-colors duration-200 hover:bg-clay"
                          >
                            {t("signUp")}
                          </button>
                          <span className="face-mono text-steel">{t("groupCap")}</span>
                        </div>
                      </div>
                    </div>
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
