import os
import json
import requests
from flask import Blueprint, request, jsonify, session
from .models import User
from . import db

chatbot_bp = Blueprint('chatbot', __name__)

# In-memory storage for chat context (use Redis in production)
chat_contexts = {}

def get_gemini_response(message, context=None):
    """
    Send message to Google Gemini API and get response
    """
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key:
        # Fallback responses when Gemini API is not configured
        fallback_responses = {
            "hello": "Hello! I'm your AI assistant for the Link-Verified E-commerce Platform. I can help you with questions about link safety, trusted platforms, and how to use our verification system.",
            "help": "I can help you with:\n• Link safety and verification\n• Which platforms are trusted (Amazon, Flipkart, Myntra, Ajio, Meesho, Snapdeal, etc.)\n• How to upload products\n• General e-commerce safety tips\n• Platform features and usage",
            "platforms": "Our platform supports these trusted e-commerce sites:\n• Amazon (amazon.in, amazon.com)\n• Flipkart\n• Myntra\n• Ajio\n• Meesho\n• Snapdeal\n• Tata CLiQ\n• Croma\n• Nykaa\n• BigBasket\n• Grofers\n• Paytm Mall",
            "safety": "Here are some e-commerce safety tips:\n• Always verify links before clicking\n• Check for HTTPS in URLs\n• Look for trusted platform domains\n• Be cautious of suspicious offers\n• Use our verification system for added security",
            "upload": "To upload a product:\n1. Click the 'Add Product' button\n2. Fill in product details\n3. Add a product image\n4. Paste the product link\n5. Our system will verify the link automatically\n6. Only verified links from trusted platforms are accepted"
        }
        
        # Simple keyword matching for fallback
        message_lower = message.lower()
        for keyword, response in fallback_responses.items():
            if keyword in message_lower:
                return response
        
        return "I'm here to help with questions about our Link-Verified E-commerce Platform. You can ask me about trusted platforms, link safety, or how to use our verification system. The AI service is currently being configured, but I can still provide basic assistance!"
    
    try:
        # Gemini API endpoint
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={api_key}"
        
        # Prepare the prompt with context about the platform
        system_prompt = """You are a helpful AI assistant for a Link-Verified E-commerce Platform. This platform helps users verify product links from trusted e-commerce sites before uploading them.

Key information about the platform:
- Trusted domains: Amazon (amazon.in, amazon.com), Flipkart, Myntra, Ajio, Meesho, Snapdeal, Tata CLiQ, Croma
- The platform verifies links for safety and authenticity
- Users can upload products with images, descriptions, categories, and prices
- Only verified links from trusted domains are accepted
- The system blocks unsafe, fake, or malicious links

Help users with questions about:
- Link safety and verification
- Which platforms are trusted
- How to upload products
- General e-commerce safety tips
- Platform features and usage

Keep responses helpful, concise, and focused on e-commerce link safety."""

        # Build conversation history
        messages = [{"role": "user", "parts": [{"text": system_prompt}]}]
        
        # Add context if available
        if context:
            for msg in context[-5:]:  # Keep last 5 messages for context
                messages.append({"role": "user", "parts": [{"text": msg["user"]}]})
                messages.append({"role": "model", "parts": [{"text": msg["bot"]}]})
        
        # Add current message
        messages.append({"role": "user", "parts": [{"text": message}]})
        
        payload = {
            "contents": messages,
            "generationConfig": {
                "temperature": 0.7,
                "topK": 40,
                "topP": 0.95,
                "maxOutputTokens": 1024,
            }
        }
        
        headers = {
            'Content-Type': 'application/json',
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            if 'candidates' in data and len(data['candidates']) > 0:
                return data['candidates'][0]['content']['parts'][0]['text']
            else:
                return "I'm sorry, I couldn't generate a response. Please try again."
        else:
            return f"I'm having trouble connecting to the AI service. Error: {response.status_code}"
            
    except requests.exceptions.Timeout:
        return "I'm taking too long to respond. Please try again with a shorter message."
    except requests.exceptions.RequestException as e:
        return "I'm having trouble connecting to the AI service. Please try again later."
    except Exception as e:
        return "I encountered an error. Please try again."

@chatbot_bp.route('/chat', methods=['POST'])
def chat():
    """
    Handle chatbot messages
    """
    try:
        data = request.get_json()
        message = data.get('message', '').strip()
        
        if not message:
            return jsonify({'error': 'Message is required'}), 400
        
        # Get user session for context (optional)
        user_id = session.get('user_id')
        user_context_key = f"user_{user_id}" if user_id else "anonymous"
        
        # Get or create context for this user
        if user_context_key not in chat_contexts:
            chat_contexts[user_context_key] = []
        
        context = chat_contexts[user_context_key]
        
        # Get AI response
        bot_response = get_gemini_response(message, context)
        
        # Store conversation in context
        context.append({
            "user": message,
            "bot": bot_response
        })
        
        # Keep only last 10 messages to prevent memory issues
        if len(context) > 10:
            context = context[-10:]
            chat_contexts[user_context_key] = context
        
        return jsonify({
            'response': bot_response,
            'success': True
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': 'An error occurred while processing your message',
            'success': False
        }), 500

@chatbot_bp.route('/chat/clear', methods=['POST'])
def clear_chat():
    """
    Clear chat context for the current user
    """
    try:
        user_id = session.get('user_id')
        user_context_key = f"user_{user_id}" if user_id else "anonymous"
        
        if user_context_key in chat_contexts:
            del chat_contexts[user_context_key]
        
        return jsonify({
            'message': 'Chat history cleared',
            'success': True
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': 'An error occurred while clearing chat',
            'success': False
        }), 500
