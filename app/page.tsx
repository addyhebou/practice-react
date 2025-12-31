'use client';
import { useEffect, useRef, useState } from 'react';
/**
 * 
Your Challenge: Interactive Comment System
Time Limit: 45 minutes
Scenario: You're building a comment section for a blog post (similar to Reddit/YouTube comments).

Requirements:
Core Features (Must Have):

Display a list of comments fetched from an API ✅ 1. 11 min
Each comment shows: author name, comment text, timestamp, like count ✅ 1. 11 min
Add a new comment (form with name + text) ✅ 4. 31 min
Like/unlike a comment (toggle) ✅ 2. 18 min
Delete a comment ✅ 3. 22 min
Show loading state while fetching ✅ 1. 11 min
Show error state if fetch fails ✅ 1. 11 min

Bonus Features (If Time Permits):

Nested replies (comments can have replies)
Sort comments by: "Most Recent", "Most Liked", "Oldest" ✅ 5. 42 min
Character limit on comment text (max 500 chars) with counter ✅ 6. 46 min


API to Use:
typescript// GET comments
fetch('https://jsonplaceholder.typicode.com/comments?postId=1')

// Response format:
{
  postId: 1,
  id: 1,
  name: "id labore ex et quam laborum",
  email: "Eliseo@gardner.biz",
  body: "laudantium enim quasi est quidem magnam..."
}
```

**Note:** This API doesn't support POST/DELETE, so **simulate** those operations:
- Add comment: Generate a new ID locally, add to state
- Delete comment: Filter it out from state
- Like: Track likes in local state (not on server)

---

## Expected UI Structure:
```
┌─────────────────────────────────────┐
│  Add Comment Form                    │
│  [Name Input]                        │
│  [Comment Textarea]                  │
│  [Submit Button]                     │
├─────────────────────────────────────┤
│  Sort By: [Dropdown]                 │
├─────────────────────────────────────┤
│  Comment #1                          │
│  👤 John Doe                         │
│  💬 "Great post!"                    │
│  👍 5 likes  [Like] [Delete]        │
├─────────────────────────────────────┤
│  Comment #2                          │
│  👤 Jane Smith                       │
│  💬 "I disagree because..."          │
│  👍 12 likes [Like] [Delete]        │
└─────────────────────────────────────┘

Hints (Only if stuck):
<details>
<summary>Click to reveal hints (try without first!)</summary>

Use the email field as author name
Use the body field as comment text
Add a likes property locally (default to 0)
Add a liked boolean to track if user liked it
For timestamp, use new Date().toLocaleDateString()
Remember to handle the case where comments array is empty

</details>

Evaluation Criteria:

Functionality (40%) - Does it work?
Code Quality (30%) - Clean, readable, organized?
State Management (15%) - Proper use of useState/useEffect?
Error Handling (10%) - Loading/error states?
UX Details (5%) - Edge cases, validation?


Rules:

✅ You can use any React hooks
✅ You can use TypeScript
✅ You can ask clarifying questions
❌ No looking at documentation (simulate real interview)
❌ No AI assistance (just you and your knowledge)
 */

const getComments = async () => {
  const response = await fetch(
    'https://jsonplaceholder.typicode.com/comments?postId=1'
  );
  if (!response.ok) throw new Error('Error fetching from API');
  return response.json();
};

interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
  likes: number;
  liked: boolean;
  timestamp: number;
}

type SortByKey = 'none' | 'time-asc' | 'time-desc' | 'likes-asc' | 'likes-desc';

/**
 * 
    "postId": 1,
    "id": 1,
    "name": "id labore ex et quam laborum",
    "email": "Eliseo@gardner.biz",
    "body": "laudantium enim quasi est quidem magnam voluptate ipsam eos\ntempora quo necessitatibus\ndolor quam autem quasi\nreiciendis et nam sapiente accusantium"
 */

export default function Home() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [deletedCommentIDs, setDeletedCommentIDs] = useState<number[]>([]);
  const [commentText, setCommentText] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortByKey>('none');

  const handleLikeComment = (commentID: number) => {
    setComments(
      [...comments].map((comment) => {
        if (comment.id === commentID) {
          return {
            ...comment,
            likes: comment.liked ? comment.likes - 1 : comment.likes + 1,
            liked: !comment.liked,
          };
        }
        return comment;
      })
    );
  };

  const addComment = () => {
    const newComment: Comment = {
      id: Date.now(),
      name,
      email,
      liked: true,
      likes: 1,
      body: commentText,
      postId: 1,
      timestamp: Date.now(),
    };
    setComments([...comments, newComment]);
    setCommentText('');
  };
  const handleDeleteComment = (commentID: number) => {
    setDeletedCommentIDs([...deletedCommentIDs, commentID]);
  };

  const handleSubmittingComment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !commentText.trim()) return;
    addComment();
  };
  const handleCommentingText = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCommentText(e.target.value);
  };
  const handleChangeName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };
  const handleChangeEmail = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  const handleSortBy = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value as SortByKey);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getComments();
        setComments(
          [...data].map((comment) => {
            return {
              ...comment,
              likes: 0,
              liked: false,
              timestamp: comment.id,
            };
          })
        );
      } catch (error) {
        console.error('Error getting comments: ', error);
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error fetching data...</p>;

  const filteredComments = [...comments].filter((comment) => {
    if (!deletedCommentIDs.includes(comment.id)) return true;
    return false;
  });

  const sortedComments = [...filteredComments].sort((a, b) => {
    if (sortBy === 'likes-desc') return b.likes - a.likes;
    if (sortBy === 'likes-asc') return a.likes - b.likes;
    if (sortBy === 'time-desc') return b.timestamp - a.timestamp;
    if (sortBy === 'time-asc') return a.timestamp - b.timestamp;
    return 0;
  });
  return (
    <div>
      <ul
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* Add Comment Form */}
        <form onSubmit={handleSubmittingComment}>
          <input
            value={name}
            onChange={handleChangeName}
            placeholder="Type your name"
          />
          <input
            value={email}
            onChange={handleChangeEmail}
            placeholder="Type your email"
          />
          <textarea
            value={commentText}
            onChange={handleCommentingText}
            placeholder="Type your comment"
            maxLength={500}
          />
          {commentText.length >= 500 && (
            <p style={{ color: 'red' }}>
              Comment must be less than 500 characters
            </p>
          )}
          <button type="submit">Submit Comment</button>
        </form>
        {/* Sort By */}
        <select name="Sort By" value={sortBy} onChange={handleSortBy}>
          <option value="time-desc">Most Recent</option>
          <option value="likes-desc">Most Liked</option>
          <option value="likes-asc">Least Liked</option>
          <option value="time-asc">Oldest</option>
          <option value="none">None</option>
        </select>
        {/* Comment List */}
        {sortedComments.length === 0 ? (
          <li>No comments – add the first one</li>
        ) : (
          sortedComments.map((comment) => {
            return (
              <li key={comment.id}>
                <p>Comment #{comment.id}</p>
                <p>👤 {comment.name}</p>
                <p>⏰ {new Date(comment.timestamp).toLocaleDateString()}</p>
                <p>💬 "{comment.body}"</p>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    gap: '20px',
                  }}
                >
                  <p>👍 {comment.likes} like</p>
                  <button onClick={() => handleLikeComment(comment.id)}>
                    {comment.liked && 'Remove '}Like
                  </button>
                  <button onClick={() => handleDeleteComment(comment.id)}>
                    Delete
                  </button>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

// ┌─────────────────────────────────────┐
// │  Add Comment Form                    │
// │  [Name Input]                        │
// │  [Comment Textarea]                  │
// │  [Submit Button]                     │
// ├─────────────────────────────────────┤
// │  Sort By: [Dropdown]                 │
// ├─────────────────────────────────────┤
