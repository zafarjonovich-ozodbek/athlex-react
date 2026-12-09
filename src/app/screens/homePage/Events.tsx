import { Box, Stack } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react"; //@ts-ignore
import SwiperCore, { Autoplay, Navigation, Pagination } from "swiper";
import { plans } from "../../lib/data/plans";

SwiperCore.use([Autoplay, Navigation, Pagination]);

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
          slidesPerView={"auto"}
          centeredSlides={true}
          spaceBetween={30}
          navigation={{
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
          }}
          pagination={{
            el: ".swiper-pagination",
            clickable: true,
          }}
          autoplay={{
            delay: 2000,
            disableOnInteraction: true,
          }}
        >
          {plans.map((value, number) => {
            return (
              <SwiperSlide key={`${value.title}-${number}`} className="home-event-slide">
                <article className="home-event-card">
                  <div className="home-event-image">
                    <img src={value.img} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                  </div>
                  <div className="home-event-content">
                    <div className="home-event-meta">{value.date} <span>·</span> {value.location}</div>
                    <h3>{value.title}</h3>
                    <p>{value.desc}</p>
                    <span className="home-event-host">Hosted by {value.author}</span>
                  </div>
                </article>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <Box className="home-events-controls">
          <button className="swiper-button-prev" aria-label="Previous event">←</button>
          <div className="swiper-pagination" />
          <button className="swiper-button-next" aria-label="Next event">→</button>
        </Box>
      </Stack>
    </section>
  );
}
