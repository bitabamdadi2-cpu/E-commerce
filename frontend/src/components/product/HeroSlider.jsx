import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import { assetUrl } from "../../api/axiosClient";

const HeroSlider = ({ slides = [] }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) return null;

  const go = (dir) => setIndex((i) => (i + dir + slides.length) % slides.length);

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        aspectRatio: { xs: "16 / 9", md: "24 / 7" },
        borderRadius: 4,
        overflow: "hidden",
        bgcolor: "grey.100",
        boxShadow: "0 10px 26px rgba(17,24,39,0.14)",
      }}
    >
      {slides.map((slide, i) => (
        <Box
          key={slide._id}
          component={RouterLink}
          to={slide.path || "/products"}
          sx={{
            position: "absolute",
            inset: 0,
            opacity: i === index ? 1 : 0,
            transition: "opacity .6s ease",
            display: "block",
          }}
        >
          <Box
            component="img"
            src={assetUrl(slide.image)}
            alt={slide.title}
            sx={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(0deg, rgba(15,17,25,0.55) 0%, rgba(15,17,25,0.05) 45%, rgba(15,17,25,0) 70%)",
            }}
          />
          {slide.title && (
            <Typography
              variant="h6"
              fontWeight={800}
              sx={{
                position: "absolute",
                bottom: { xs: 28, md: 34 },
                insetInlineStart: { xs: 20, md: 32 },
                color: "#fff",
                textShadow: "0 2px 10px rgba(0,0,0,0.35)",
                maxWidth: "70%",
              }}
            >
              {slide.title}
            </Typography>
          )}
        </Box>
      ))}

      {slides.length > 1 && (
        <>
          <IconButton
            onClick={() => go(-1)}
            size="small"
            sx={{
              position: "absolute",
              top: "50%",
              right: 10,
              transform: "translateY(-50%)",
              bgcolor: "rgba(255,255,255,0.85)",
              "&:hover": { bgcolor: "#fff" },
            }}
          >
            <ArrowForwardIosRoundedIcon fontSize="small" />
          </IconButton>
          <IconButton
            onClick={() => go(1)}
            size="small"
            sx={{
              position: "absolute",
              top: "50%",
              left: 10,
              transform: "translateY(-50%)",
              bgcolor: "rgba(255,255,255,0.85)",
              "&:hover": { bgcolor: "#fff" },
            }}
          >
            <ArrowBackIosNewRoundedIcon fontSize="small" />
          </IconButton>
          <Box sx={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 0.75 }}>
            {slides.map((s, i) => (
              <Box
                key={s._id}
                onClick={(e) => {
                  e.preventDefault();
                  setIndex(i);
                }}
                sx={{
                  width: i === index ? 20 : 8,
                  height: 8,
                  borderRadius: 4,
                  bgcolor: i === index ? "primary.main" : "rgba(255,255,255,0.7)",
                  transition: "all .3s",
                  cursor: "pointer",
                }}
              />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
};

export default HeroSlider;
