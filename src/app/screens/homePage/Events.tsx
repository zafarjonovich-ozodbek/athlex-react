import { Box, Stack } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react"; //@ts-ignore
import SwiperCore, { Autoplay } from "swiper"; //@ts-ignore
import "swiper/css";
import { plans } from "../../lib/data/plans";

SwiperCore.use([Autoplay]);

export default function Events() {
  return (
    <section className="home-events" aria-labelledby="events-title">
      <Stack className="home-events-main">
        <div className="section-heading home-events-heading">
          <div>
            <span className="section-kicker">Move together</span>
            <h2 id="events-title">Events & community</h2>
          </div>
        </div>

        <Swiper
          className="home-events-slider"
          direction="horizontal"
          slidesPerView={4}
          centeredSlides={false}
          spaceBetween={24}
          speed={700}
          loop={true}
          loopedSlides={4}
          loopAdditionalSlides={0}
          grabCursor={true}
          breakpoints={{
            0: { slidesPerView: 1.15, spaceBetween: 12 },
            600: { slidesPerView: 2, spaceBetween: 24 },
            900: { slidesPerView: 4, spaceBetween: 24 },
          }}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
        >
          {plans.map((value, number) => {
            return (
              <SwiperSlide
                key={`${value.title}-${number}`}
                className="home-event-slide"
              >
                <article className="home-event-card">
                  <div className="home-event-image">
                    <img
                      //@ts-ignore
                      src={`${process.env.PUBLIC_URL}${value.img}`}
                      alt=""
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                  <div className="home-event-content">
                    <div className="home-event-meta">
                      {value.date} <span>·</span> {value.location}
                    </div>
                    <h3>{value.title}</h3>
                    <p>{value.desc}</p>
                    <span className="home-event-host">
                      Hosted by {value.author}
                    </span>
                  </div>
                </article>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <Box className="home-events-controls" aria-hidden="true" />
      </Stack>
    </section>
  );
}
