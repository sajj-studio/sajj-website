'use client'
import Image, { StaticImageData } from 'next/image'
import styled, { css } from 'styled-components'
import { HelloContactSection } from './hello-contact'
import { FunkyBorder, funkyBorderStyle } from './funky-border'
import { AboutUsSection } from './about-us-section'
import { WhatWeDo } from './what-we-do'
import montrealSkyline from '@/assets/images/montreal_skyline.jpg'
import { ReactNode } from 'react'

export function HomePageContent(): ReactNode {
  return (
    <>
      <HelloContactSection />

      <ImageContainer img={montrealSkyline}>
        <div id="about-us" />
        <div>
          <HiddenImage src={montrealSkyline} alt="" />
          <FunkyBorder top />
        </div>
        <DesktopOnly>
          <AboutUsSection />
        </DesktopOnly>
      </ImageContainer>
      <ContentContainer>
        <MobileOnly>
          <AboutUsSection />
        </MobileOnly>
        <div id="what-we-do" />
        <WhatWeDo />
      </ContentContainer>
    </>
  )
}

const MobileOnly = styled.div`
  ${({ theme }) => css`
    display: initial;
    ${theme.media.desktop} {
      display: none;
    }
  `}
`
const DesktopOnly = styled.div`
  ${({ theme }) => css`
    display: none;
    ${theme.media.desktop} {
      display: initial;
    }
  `}
`

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ImageContainer = styled(({ img, ...props }) => <section {...props} />)<{
  img: StaticImageData
}>`
  ${({ img, theme }) => css`
    ${funkyBorderStyle('top')};
    padding-top: 0;
    position: relative;
    background:
      linear-gradient(180deg, rgba(100, 26, 255, 0) 33.85%, #641aff 100%),
      url(${img.src});
    background-position-y: center;
    background-repeat: no-repeat;

    ${theme.media.desktop} {
      background-color: #641aff;
      background-image:
        linear-gradient(
          90deg,
          rgba(100, 26, 255, 1) 0%,
          rgba(100, 26, 255, 1) 30%,
          rgba(99, 24, 255, 0) 100%
        ),
        linear-gradient(
          90deg,
          rgba(100, 26, 255, 1) 0%,
          rgba(99, 24, 255, 0) 60%
        ),
        url(${img.src});
      /* The second gradient is sized and placed exactly like the image so it
         always hides the image's left edge, however wide the screen is. */
      background-size:
        100% 100%,
        ${img.width}px ${img.height}px,
        ${img.width}px ${img.height}px;
      background-position:
        0 0,
        right center,
        right center;
      background-repeat: no-repeat;
    }
  `}
`

const HiddenImage = styled(Image)`
  ${({ theme }) => css`
    opacity: 0;
    width: 100%;
    height: auto;
    display: block;
    ${theme.media.desktop} {
      display: none;
    }
  `}
`

const ContentContainer = styled.section`
  ${({ theme }) => css`
    background: linear-gradient(18.79deg, #182e74 20.58%, #641aff 89.82%);

    ${theme.media.desktop} {
      background: linear-gradient(180deg, #641aff 0%, #182e74 119.88%);
    }
  `}
`
