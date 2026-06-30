const STORAGE_KEY = 'luminablog_posts';

/**
 * Generate a pseudo-random UUID
 */
function generateId() {
    return 'id-' + Math.random().toString(36).substr(2, 16);
}

/**
 * Get all posts from localStorage
 */
function getPosts() {
    const postsStr = localStorage.getItem(STORAGE_KEY);
    if (!postsStr) {
        return [];
    }
    try {
        return JSON.parse(postsStr);
    } catch (e) {
        console.error("Error parsing posts from local storage", e);
        return [];
    }
}

/**
 * Save all posts to localStorage
 */
function savePosts(posts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

/**
 * Get a specific post by ID
 */
function getPost(id) {
    const posts = getPosts();
    return posts.find(p => p.id === id) || null;
}

/**
 * Create or Update a post
 * If post.id exists, it updates. Otherwise, it creates a new post.
 */
function savePost(post) {
    const posts = getPosts();
    if (post.id) {
        // Update
        const index = posts.findIndex(p => p.id === post.id);
        if (index !== -1) {
            posts[index] = { ...posts[index], ...post };
        } else {
            posts.push(post);
        }
    } else {
        // Create
        post.id = generateId();
        if(!post.date) {
            post.date = new Date().toISOString();
        }
        if(post.likes === undefined) post.likes = 0;
        if(!post.comments) post.comments = [];
        posts.push(post);
    }
    // Sort posts by date descending so newest is first by default in storage
    posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    savePosts(posts);
    return post;
}

/**
 * Delete a post by ID
 */
function deletePost(id) {
    let posts = getPosts();
    posts = posts.filter(p => p.id !== id);
    savePosts(posts);
}

/**
 * Add a comment to a post
 */
function addComment(postId, comment) {
    const post = getPost(postId);
    if (post) {
        comment.id = generateId();
        comment.date = new Date().toISOString();
        post.comments.push(comment);
        savePost(post); // Re-save the updated post
        return comment;
    }
    return null;
}

/**
 * Toggle like on a post
 */
function toggleLike(postId, isLiked) {
    const post = getPost(postId);
    if (post) {
        if (isLiked) {
            post.likes = Math.max(0, post.likes - 1);
        } else {
            post.likes += 1;
        }
        savePost(post);
        return post.likes;
    }
    return 0;
}

// Optional: seed some initial data if empty
function seedInitialData() {
    if (getPosts().length === 0) {
        const dummyPosts = [
            {
                id: generateId(),
                title: "Getting Started with Vanilla JavaScript",
                author: "Admin",
                category: "Development",
                date: new Date().toISOString(),
                imageUrl: "https://images.unsplash.com/photo-1627398240309-0896510091b1?auto=format&fit=crop&w=800&q=80",
                content: "Vanilla JavaScript is more powerful than ever. With ES6 features, you don't always need a framework to build modern web applications. In this post, we'll explore some fundamental concepts that make vanilla JS a joy to use.",
                status: "published",
                likes: 5,
                comments: []
            },
            {
                id: generateId(),
                title: "Minimalist Web Design Trends 2026",
                author: "DesignGuru",
                category: "Design",
                date: new Date(Date.now() - 86400000).toISOString(),
                imageUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80",
                content: "Less is more. The minimalist trend continues to dominate the web. Focus on typography, whitespace, and subtle micro-interactions to create a premium feel.",
                status: "published",
                likes: 12,
                comments: [
                    { id: generateId(), author: "Jane", text: "Love the clean aesthetic!", date: new Date().toISOString() }
                ]
            }
        ];
        savePosts(dummyPosts);
    }
}

// Initialize seed data
seedInitialData();
