//Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
//for each session above command for npm

const imageFilename = document.getElementById('image-filename');
const imageInput = document.getElementById('imageUpload');
const generateBtn = document.getElementById('generateBtn');
const resultsContainer = document.getElementById('results-container');
const resultsDiv = document.getElementById('results');
const loader = document.getElementById('loader');
const imagePreviewContainer = document.getElementById('image-preview-container');
const imagePreview = document.getElementById('image-preview');

const NETLIFY_FUNCTION_URL = '/.netlify/functions/generate_content';

// Image preview after choosing file
imageInput.addEventListener('change', () => {
    const file = imageInput.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            imagePreviewContainer.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
});

generateBtn.addEventListener('click', async () => {
    const imageFile = imageInput.files[0];
    if (!imageFile) {
        alert("Please upload an image first!");
        return;
    }

    // Hide previous  and show the loader
    resultsContainer.classList.add('hidden');
    resultsDiv.innerHTML = '';
    loader.classList.remove('hidden');

    const reader = new FileReader();
    reader.readAsDataURL(imageFile);
    reader.onloadend = async () => {
        const base64data = reader.result.split(',')[1];

        try {
            const response = await fetch(NETLIFY_FUNCTION_URL, {
                method: 'POST',
                body: JSON.stringify({
                    image_data: base64data,
                    mime_type: imageFile.type
                })
            });

            if (!response.ok) {
                throw new Error(`The server responded with an error: ${response.status}`);
            }

            const responseText = await response.text();
            
            try {
                const data = JSON.parse(responseText);
                resultsDiv.innerHTML = `
                    <h3>Title:</h3><p>${data.title}</p>
                    <h3>Description:</h3><p>${data.description}</p>
                    <h3>Social Media Post:</h3><p>${data.social_post}</p>
                `;
                resultsContainer.classList.remove('hidden');
            } catch (parseError) {
                throw new Error(`Failed to parse server response. Raw response: ${responseText}`);
            }

        } catch (error) {
            resultsDiv.innerHTML = `<p class="error">An error occurred: ${error.message}</p>`;
            resultsContainer.classList.remove('hidden');
        } finally {
            loader.classList.add('hidden');
        }
    };
});