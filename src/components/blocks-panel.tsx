"use client";

import { useEffect } from "react";
import { Box, Text } from "@chakra-ui/react";
import { AddressLink } from "@/components/search-form";
import type { FoundBlock } from "@/lib/canister";
import { formatAgo } from "@/lib/hashrate";

const COLORS = ["#9a4e24", "#c4a574", "#d4a017", "#221c16", "#f3efe6", "#6b3a1f"];

export function BlocksPanel({
  blocks,
  showAddress = false,
}: {
  blocks: FoundBlock[];
  showAddress?: boolean;
}) {
  const signature = blocks.map((block) => block.height.toString()).join(",");
  useConfetti(signature);

  if (blocks.length === 0) return null;
  const newest = blocks[0];
  const title =
    blocks.length === 1 ? "A Bitcoin block was found" : `${blocks.length} Bitcoin blocks were found`;

  return (
    <Box
      mt="8"
      px={{ base: "5", sm: "8" }}
      py={{ base: "8", sm: "10" }}
      textAlign="center"
      borderWidth="1px"
      borderColor="#e4c9a8"
      bg="#fff8ee"
      role="status"
    >
      <Text fontSize="xs" letterSpacing="0.18em" color="accent">
        FOUND ON PERSEPOLIS
      </Text>
      <Text
        as="h2"
        mt="3"
        fontFamily="heading"
        fontSize={{ base: "1.85rem", sm: "3rem" }}
        lineHeight="1.15"
      >
        {title}
      </Text>
      <Text mt="4" fontSize={{ base: "md", sm: "lg" }}>
        {newest.name} mined block #{newest.height.toLocaleString()} on Persepolis.
      </Text>
      <Text mt="2" fontSize="sm" color="fg.muted">
        {formatAgo(newest.foundAt)}
      </Text>
      {showAddress ? (
        <Box mt="4">
          <AddressLink address={newest.btcAddress} />
        </Box>
      ) : null}
      {blocks.length > 1 ? (
        <Box as="ul" m="0" mt="6" p="0" css={{ listStyle: "none" }}>
          {blocks.slice(1).map((block) => (
            <Box as="li" key={block.height.toString()} mt="3">
              <Text fontFamily="mono" fontSize="sm">
                #{block.height.toLocaleString()}
                <Text as="span" ml="2" color="fg.muted" fontFamily="body">
                  {block.name}
                  {" · "}
                  {formatAgo(block.foundAt)}
                </Text>
              </Text>
              {showAddress ? (
                <Box mt="1">
                  <AddressLink address={block.btcAddress} />
                </Box>
              ) : null}
            </Box>
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

function useConfetti(signature: string) {
  useEffect(() => {
    if (!signature) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40;";
    document.body.appendChild(canvas);
    const stop = launch(canvas);
    const timer = window.setTimeout(() => {
      stop();
      canvas.remove();
    }, 3400);
    return () => {
      stop();
      window.clearTimeout(timer);
      canvas.remove();
    };
  }, [signature]);
}

function launch(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ratio = window.devicePixelRatio || 1;

  function size() {
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
  }
  size();

  const pieces = Array.from({ length: 160 }, () => ({
    x: Math.random() * window.innerWidth,
    y: -24 - Math.random() * window.innerHeight * 0.55,
    w: 6 + Math.random() * 7,
    h: 9 + Math.random() * 8,
    vx: -1.8 + Math.random() * 3.6,
    vy: 2.2 + Math.random() * 3.4,
    rot: Math.random() * Math.PI,
    spin: -0.18 + Math.random() * 0.36,
    color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? COLORS[0],
  }));

  let frame = 0;
  let raf = 0;
  const tick = () => {
    frame += 1;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const piece of pieces) {
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.vy += 0.045;
      piece.rot += piece.spin;
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.rot);
      context.fillStyle = piece.color;
      context.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
      context.restore();
    }
    if (frame < 200) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
