import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from apps.menu.models import MenuItem

class RecommendationService:
    @staticmethod
    def get_recommendations(user_history_items, top_n=5):
        """
        user_history_items: List of MenuItem objects the user has ordered before.
        """
        all_items = MenuItem.objects.all()
        if not all_items:
            return []

        # Create a DataFrame for processing
        data = []
        for item in all_items:
            # Combine category and ingredients for feature extraction
            features = f"{item.category.name} {item.ingredients}"
            data.append({
                'id': item.id,
                'name': item.name,
                'features': features
            })
        
        df = pd.DataFrame(data)

        # Vectorize features
        tfidf = TfidfVectorizer(stop_words='english')
        tfidf_matrix = tfidf.fit_transform(df['features'])

        # Calculate similarity
        cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

        # Get indices of items the user has already liked/ordered
        history_ids = [item.id for item in user_history_items]
        history_indices = df[df['id'].isin(history_ids)].index.tolist()

        if not history_indices:
            # If no history, return top popularity items as fallback
            return all_items.order_by('-popularity_score')[:top_n]

        # Aggregate similarity scores for all items in history
        sim_scores = cosine_sim[history_indices].sum(axis=0)
        
        # Get top matching items indices (excluding history if desired, but here we just take top)
        item_indices = sim_scores.argsort()[::-1]
        
        recommended_ids = []
        for idx in item_indices:
            item_id = df.iloc[idx]['id']
            if item_id not in history_ids:
                recommended_ids.append(item_id)
            if len(recommended_ids) >= top_n:
                break
        
        return MenuItem.objects.filter(id__in=recommended_ids)

    @staticmethod
    def get_popular_items(top_n=5):
        return MenuItem.objects.filter(is_available=True).order_by('-popularity_score')[:top_n]
