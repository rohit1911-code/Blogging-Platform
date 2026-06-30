document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const views = document.querySelectorAll('.view');
    const navItems = document.querySelectorAll('.nav-item');
    const btnCreateNav = document.getElementById('btn-create-nav');
    const navLogo = document.getElementById('nav-logo');
    
    // Editor Elements
    const editorForm = document.getElementById('editor-form');
    const editorTitle = document.getElementById('editor-title');
    const editPostId = document.getElementById('edit-post-id');
    const postTitle = document.getElementById('post-title');
    const postAuthor = document.getElementById('post-author');
    const postCategory = document.getElementById('post-category');
    const postImage = document.getElementById('post-image');
    const postContent = document.getElementById('post-content');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreview = document.getElementById('image-preview');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    const btnSaveDraft = document.getElementById('btn-save-draft');

    // Home View Elements
    const publicPostsContainer = document.getElementById('public-posts-container');
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const sortSelect = document.getElementById('sort-select');

    // Dashboard Elements
    const dashboardPostsContainer = document.getElementById('dashboard-posts-container');
    const statTotal = document.getElementById('stat-total');
    const statPublished = document.getElementById('stat-published');
    const statDrafts = document.getElementById('stat-drafts');

    // Single Post Elements
    const singlePostContent = document.getElementById('single-post-content');
    const btnBackHome = document.getElementById('btn-back-home');
    const commentForm = document.getElementById('comment-form');
    const commentPostId = document.getElementById('comment-post-id');
    const commentAuthor = document.getElementById('comment-author');
    const commentText = document.getElementById('comment-text');
    const commentsList = document.getElementById('comments-list');

    // Global State
    let currentPostId = null; 

    // --- Navigation & Routing ---
    function switchView(viewId) {
        views.forEach(view => {
            if (view.id === viewId) {
                view.classList.remove('hidden');
                view.classList.add('active-view');
            } else {
                view.classList.add('hidden');
                view.classList.remove('active-view');
            }
        });

        // Update nav styling
        navItems.forEach(item => {
            if (item.dataset.target === viewId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Refresh view data
        if (viewId === 'home-view') {
            renderHomePosts();
        } else if (viewId === 'dashboard-view') {
            renderDashboardPosts();
        } else if (viewId === 'editor-view') {
            // Optional: reset editor if creating new
            if (!currentPostId) {
                resetEditor();
            }
        } else if (viewId === 'single-post-view' && currentPostId) {
            renderSinglePost(currentPostId);
        }
    }

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            currentPostId = null; // Clear active post context
            switchView(e.target.dataset.target);
        });
    });

    btnCreateNav.addEventListener('click', () => {
        currentPostId = null;
        resetEditor();
        switchView('editor-view');
    });

    navLogo.addEventListener('click', () => {
        currentPostId = null;
        switchView('home-view');
    });

    btnBackHome.addEventListener('click', () => {
        currentPostId = null;
        switchView('home-view');
    });

    // --- Formatting Utilities ---
    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    // --- Home View Logic ---
    function renderHomePosts() {
        let posts = getPosts().filter(p => p.status === 'published');
        
        // Search
        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm) {
            posts = posts.filter(p => 
                p.title.toLowerCase().includes(searchTerm) || 
                p.content.toLowerCase().includes(searchTerm)
            );
        }

        // Filter
        const category = categoryFilter.value;
        if (category !== 'all') {
            posts = posts.filter(p => p.category === category);
        }

        // Sort
        const sortMode = sortSelect.value;
        if (sortMode === 'newest') {
            posts.sort((a, b) => new Date(b.date) - new Date(a.date));
        } else if (sortMode === 'oldest') {
            posts.sort((a, b) => new Date(a.date) - new Date(b.date));
        } else if (sortMode === 'popular') {
            posts.sort((a, b) => b.likes - a.likes);
        }

        publicPostsContainer.innerHTML = '';

        if (posts.length === 0) {
            publicPostsContainer.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <i class="ph ph-article"></i>
                    <h2>No posts found</h2>
                    <p>Try adjusting your search or filters.</p>
                </div>
            `;
            return;
        }

        posts.forEach(post => {
            const card = document.createElement('div');
            card.className = 'blog-card glass-panel';
            card.innerHTML = `
                <img src="${post.imageUrl}" alt="${post.title}" class="blog-card-img" onerror="this.src='https://via.placeholder.com/800x400?text=No+Image'">
                <div class="blog-card-content">
                    <div class="blog-card-meta">
                        <span class="blog-card-category">${post.category}</span>
                        <span>${formatDate(post.date)}</span>
                    </div>
                    <h3>${post.title}</h3>
                    <p>${post.content.substring(0, 120)}...</p>
                    <div class="blog-card-footer">
                        <div class="author-info">
                            <div class="author-avatar">${post.author.charAt(0).toUpperCase()}</div>
                            <span>${post.author}</span>
                        </div>
                        <div style="color: var(--text-secondary); font-size: 0.85rem; display: flex; gap: 10px;">
                            <span><i class="ph-fill ph-heart"></i> ${post.likes}</span>
                            <span><i class="ph-fill ph-chat-circle"></i> ${post.comments.length}</span>
                        </div>
                    </div>
                </div>
            `;
            card.addEventListener('click', () => {
                currentPostId = post.id;
                switchView('single-post-view');
            });
            publicPostsContainer.appendChild(card);
        });
    }

    [searchInput, categoryFilter, sortSelect].forEach(el => {
        el.addEventListener('input', renderHomePosts);
    });

    // --- Dashboard Logic ---
    function renderDashboardPosts() {
        const posts = getPosts();
        
        const publishedCount = posts.filter(p => p.status === 'published').length;
        const draftsCount = posts.filter(p => p.status === 'draft').length;

        statTotal.textContent = posts.length;
        statPublished.textContent = publishedCount;
        statDrafts.textContent = draftsCount;

        dashboardPostsContainer.innerHTML = '';

        if (posts.length === 0) {
            dashboardPostsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-note-pencil"></i>
                    <h2>No posts yet</h2>
                    <p>Create your first blog post to get started.</p>
                </div>
            `;
            return;
        }

        posts.forEach(post => {
            const item = document.createElement('div');
            item.className = 'dashboard-item';
            
            const isDraft = post.status === 'draft';
            const statusClass = isDraft ? 'status-draft' : 'status-published';
            const statusText = isDraft ? 'Draft' : 'Published';

            item.innerHTML = `
                <div class="dashboard-item-info">
                    <h4>${post.title}</h4>
                    <div class="dashboard-item-meta">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                        <span>${formatDate(post.date)}</span>
                        <span>${post.category}</span>
                    </div>
                </div>
                <div class="dashboard-item-actions">
                    <button class="btn btn-icon btn-edit" data-id="${post.id}" title="Edit">
                        <i class="ph ph-pencil-simple"></i>
                    </button>
                    <button class="btn btn-icon btn-danger btn-delete" data-id="${post.id}" title="Delete">
                        <i class="ph ph-trash"></i>
                    </button>
                    ${!isDraft ? `
                    <button class="btn btn-icon btn-view" data-id="${post.id}" title="View">
                        <i class="ph ph-eye"></i>
                    </button>` : ''}
                </div>
            `;
            dashboardPostsContainer.appendChild(item);
        });

        // Attach events
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                loadPostForEdit(id);
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (confirm('Are you sure you want to delete this post?')) {
                    const id = e.currentTarget.dataset.id;
                    deletePost(id);
                    renderDashboardPosts();
                }
            });
        });

        document.querySelectorAll('.btn-view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                currentPostId = e.currentTarget.dataset.id;
                switchView('single-post-view');
            });
        });
    }

    // --- Editor Logic ---
    function resetEditor() {
        editorForm.reset();
        editPostId.value = '';
        currentPostId = null;
        editorTitle.innerHTML = `Create <span class="text-gradient">Post</span>`;
        imagePreviewContainer.classList.add('hidden');
        imagePreview.src = '';
    }

    function loadPostForEdit(id) {
        const post = getPost(id);
        if (post) {
            currentPostId = id;
            editPostId.value = post.id;
            postTitle.value = post.title;
            postAuthor.value = post.author;
            postCategory.value = post.category;
            postImage.value = post.imageUrl;
            postContent.value = post.content;
            
            imagePreview.src = post.imageUrl;
            imagePreviewContainer.classList.remove('hidden');
            
            editorTitle.innerHTML = `Edit <span class="text-gradient">Post</span>`;
            switchView('editor-view');
        }
    }

    postImage.addEventListener('input', (e) => {
        if (e.target.value) {
            imagePreview.src = e.target.value;
            imagePreviewContainer.classList.remove('hidden');
        } else {
            imagePreviewContainer.classList.add('hidden');
        }
    });

    // Handle Image Load Error for preview
    imagePreview.addEventListener('error', function() {
        this.src = 'https://via.placeholder.com/800x400?text=Invalid+Image+URL';
    });

    btnCancelEdit.addEventListener('click', () => {
        resetEditor();
        switchView('dashboard-view');
    });

    function savePostHandler(status) {
        if (!editorForm.checkValidity()) {
            editorForm.reportValidity();
            return;
        }

        const postData = {
            id: editPostId.value || undefined, // undefined will trigger generateId in storage.js
            title: postTitle.value,
            author: postAuthor.value,
            category: postCategory.value,
            imageUrl: postImage.value,
            content: postContent.value,
            status: status
        };

        savePost(postData);
        resetEditor();
        switchView('dashboard-view');
    }

    btnSaveDraft.addEventListener('click', () => savePostHandler('draft'));
    editorForm.addEventListener('submit', (e) => {
        e.preventDefault();
        savePostHandler('published');
    });

    // --- Single Post Logic ---
    function renderSinglePost(id) {
        const post = getPost(id);
        if (!post) {
            switchView('home-view');
            return;
        }

        // Render Content
        singlePostContent.innerHTML = `
            <img src="${post.imageUrl}" class="post-hero-image" alt="Featured Image" onerror="this.src='https://via.placeholder.com/800x400?text=No+Image'">
            <div class="post-header">
                <h1>${post.title}</h1>
                <div class="post-meta">
                    <span class="blog-card-category">${post.category}</span>
                    <span>By <strong>${post.author}</strong></span>
                    <span>${formatDate(post.date)}</span>
                </div>
            </div>
            <div class="post-body">${post.content}</div>
            <div class="post-actions">
                <button id="btn-like-post" class="btn-like">
                    <i class="ph-fill ph-heart"></i> <span id="like-count">${post.likes}</span> Likes
                </button>
            </div>
        `;

        // Like handling
        // Note: For a real app we'd track if THIS user liked it. Here we just toggle up/down generically
        const btnLike = document.getElementById('btn-like-post');
        const likeCountEl = document.getElementById('like-count');
        let isLikedLocally = false;

        btnLike.addEventListener('click', () => {
            isLikedLocally = !isLikedLocally;
            if (isLikedLocally) {
                btnLike.classList.add('liked');
            } else {
                btnLike.classList.remove('liked');
            }
            const newLikes = toggleLike(id, !isLikedLocally);
            likeCountEl.textContent = newLikes;
        });

        // Setup Comments
        commentPostId.value = id;
        renderComments(post.comments);
    }

    function renderComments(comments) {
        commentsList.innerHTML = '';
        if (comments.length === 0) {
            commentsList.innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">No comments yet. Be the first to comment!</p>';
            return;
        }

        // Sort latest first
        const sorted = [...comments].sort((a, b) => new Date(b.date) - new Date(a.date));

        sorted.forEach(c => {
            const el = document.createElement('div');
            el.className = 'comment-card';
            el.innerHTML = `
                <div class="comment-header">
                    <span class="comment-author">${c.author}</span>
                    <span class="comment-date">${formatDate(c.date)}</span>
                </div>
                <div class="comment-text">${c.text}</div>
            `;
            commentsList.appendChild(el);
        });
    }

    commentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pid = commentPostId.value;
        const author = commentAuthor.value;
        const text = commentText.value;

        if (pid && author && text) {
            addComment(pid, { author, text });
            commentAuthor.value = '';
            commentText.value = '';
            // Re-render
            const post = getPost(pid);
            if(post) renderComments(post.comments);
        }
    });

    // --- Initialization ---
    // Start on Home View
    switchView('home-view');
});
