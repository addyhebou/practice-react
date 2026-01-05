'use client';

import { NEXT_CACHE_REVALIDATE_TAG_TOKEN_HEADER } from 'next/dist/lib/constants';
import { useEffect, useState } from 'react';

/**
 * 
 * 
 * Your Challenge: Image Slideshow
Time Limit: 45 minutes
Scenario: Build an image carousel/slideshow for a product gallery.

Requirements:
Core Features (Must Complete):

Fetch Images from API

Display images from API ✅1. 14min
Show loading state ✅1. 14min
Handle errors ✅1. 14min


Navigation Controls

Previous button (goes to previous image) ✅1. 14min
Next button (goes to next image) ✅1. 14min
Loop: after last image, go back to first ✅1. 14min
Loop: before first image, go to last ✅1. 14min


Dot Indicators

Show dots at bottom (one per image) ✅2. 19min
Highlight current dot ✅2. 19min
Click dot to jump to that image ✅3. 21min


Auto-Play

Automatically advance every 3 seconds ✅4. 32min
Pause auto-play when hovering over image
Resume when mouse leaves


Image Display

Show current image (large)
Show image author name below image
Smooth transitions between images
┌──────────────────────────────────────────┐
│                                          │
│           [Large Image Here]             │
│                                          │
│         Photo by: John Smith             │
│                                          │
│     [◄ Prev]         [Next ►]           │
│                                          │
│         ○ ○ ● ○ ○                       │
│                                          │

https://picsum.photos/v2/list?page=1&limit=5
└──────────────────────────────────────────┘

{
    "id": "0",
    "author": "Alejandro Escamilla",
    "width": 5000,
    "height": 3333,
    "url": "https://unsplash.com/photos/yC-Yzbqy7PY",
    "download_url": "https://picsum.photos/id/0/5000/3333"
}



Your Challenge: Extend Your Carousel
Time Limit: 30 minutes
Scenario: You built a basic carousel in the phone screen. Now add these features for the onsite.

Requirements:
Extension 1: Thumbnail Navigation (10 min target)

Show a row of small thumbnail images below the main image//✅ 4min
Each thumbnail is 100px wide//✅ 4min
Current thumbnail has a blue border (3px solid)//✅ 4min
Other thumbnails have gray border (1px solid)//✅ 4min
Clicking a thumbnail jumps to that image//✅ 4min
Thumbnails should be slightly transparent (0.7) when not selected //✅ 4min

Extension 2: Keyboard Navigation (10 min target) //shouldve been at the 7 min mark but i confuse keypress with keydownsmh...

Left arrow key → previous image //✅ 10min
Right arrow key → next image//✅ 10min
Escape key → pause auto-play//✅ 10min
Space bar → toggle pause/play//✅ 10min
Clean up event listener properly//✅ 10min

Extension 3: Smooth Transitions (10 min target)

Add fade transition when changing images //✅ 12min
Use CSS transition with 0.5s duration//✅ 12min
Images should fade out/in smoothly//✅ 12min
Maintain proper image sizing during transition//✅ 12min

┌──────────────────────────────────────────────┐
│                                              │
│          [Main Image - Large]                │
│                                              │
│         Photo by: John Smith                 │
│                                              │
│     [◄ Prev]    Status    [Next ►]          │
│                                              │
│         ○ ○ ● ○ ○                           │
│                                              │
│  [thumb] [thumb] [THUMB] [thumb] [thumb]    │
│    0.7      0.7     1.0     0.7     0.7     │
│   gray    gray    blue    gray    gray      │
│                                              │
│  Keyboard: ← → to navigate, ESC/Space       │
└──────────────────────────────────────────────┘
 */

interface Image {
  id: string;
  author: string;
  width: number;
  height: number;
  url: string;
  download_url: string;
}

const getImages = async () => {
  const response = await fetch('https://picsum.photos/v2/list?page=1&limit=5');
  if (!response.ok) throw new Error('Error fetching data');
  return response.json();
};

const getColor = (dotIndex: number, currentIndex: number) => {
  if (dotIndex === currentIndex) return 'black';
  return 'white';
};

const getBorder = (dotIndex: number, currentIndex: number) => {
  if (dotIndex === currentIndex) return '3px solid blue';
  return '1px solid grey';
};
const getOpacity = (dotIndex: number, currentIndex: number) => {
  if (dotIndex === currentIndex) return '1';
  return '0.7';
};

export default function Home() {
  const [images, setImages] = useState<Image[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [pause, setPause] = useState(false);

  const handleNavigate = (action: 'prev' | 'next') => {
    action === 'prev'
      ? setCurrentPageIndex((page) =>
          currentPageIndex === 0 ? images.length - 1 : page - 1
        )
      : setCurrentPageIndex((page) =>
          page === images.length - 1 ? 0 : page + 1
        );
  };

  const handleNavigateToImage = (targetIndex: number) => {
    setCurrentPageIndex(targetIndex);
  };
  const handleAutoPlay = (action: 'pause' | 'play') => {
    if (action === 'pause') {
      console.log('mouse over and pausing');
      setPause(true);
    } else {
      console.log('mouse out and playing');
      setPause(false);
    }
  };

  const handleKeyPress = (e: KeyboardEvent) => {
    console.log(e.key);
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleNavigate('prev');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNavigate('next');
    } else if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      setPause(true);
    } else if (e.key === ' ') {
      e.preventDefault();
      setPause((pause) => !pause);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getImages();
        console.log({ data });
        setImages(data);
      } catch (error) {
        console.error('Error getting images: ', error);
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (pause) return;
    const timer = setInterval(() => {
      console.log('advancing');
      setCurrentPageIndex((page) =>
        page === images.length - 1 ? 0 : page + 1
      );
    }, 3000);
    return () => clearInterval(timer);
  }, [pause, images.length]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [handleKeyPress]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading...</p>;
  if (images.length === 0) return <p>No images fetched...</p>;
  if (isNaN(currentPageIndex)) return <p>Current index is not a number</p>;

  const currentImage = isNaN(currentPageIndex)
    ? images[0]
    : images[currentPageIndex];
  return (
    <div>
      <h1>Carousel</h1>
      <img
        src={currentImage.url}
        width={currentImage.width}
        height={currentImage.height}
        alt={currentImage.author}
        onMouseOver={() => handleAutoPlay('pause')}
        onMouseLeave={() => handleAutoPlay('play')}
        style={{
          border: '2px solid red',
          transition: 'all 0.5s ease-in-out',
        }}
      />
      <p>Photo by: {currentImage.author}</p>
      <p>{currentImage.id}</p>
      <div>
        <button onClick={() => handleNavigate('prev')}>⬅️ Prev</button>
        <button onClick={() => handleNavigate('next')}>Next ➡️</button>
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
        }}
      >
        {images.map((image, i) => {
          return (
            <div key={image.id}>
              <div
                key={i}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '200px',
                  background: getColor(i, currentPageIndex),
                  border: '2px solid black',
                  transition: 'all 0.5s ease-in-out',
                }}
                onClick={() => handleNavigateToImage(i)}
              />
              <img
                src={image.url}
                width={100}
                alt={'Image for: ' + image.author}
                style={{
                  border: getBorder(i, currentPageIndex),
                  opacity: getOpacity(i, currentPageIndex),
                  cursor: 'pointer',
                }}
                onClick={() => handleNavigateToImage(i)}
              />
            </div>
          );
        })}
        <p>{pause ? 'Paused' : 'Playing'}</p>
      </div>
      <p> Keyboard: ← → to navigate, ESC/Space </p>
    </div>
  );
}
