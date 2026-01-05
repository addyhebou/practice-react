'use client';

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
        style={{ border: '2px solid red' }}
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
            <div
              key={i}
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '200px',
                background: getColor(i, currentPageIndex),
                border: '2px solid black',
              }}
              onClick={() => handleNavigateToImage(i)}
            />
          );
        })}
        <p>{pause ? 'Paused' : 'Playing'}</p>
      </div>
    </div>
  );
}
