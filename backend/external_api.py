"""
External API Service
Fetches real government schemes from external APIs
"""

import requests
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class ExternalSchemeAPI:
    """Service to fetch schemes from external government APIs"""
    
    def __init__(self):
        # MyScheme API (Government of India)
        self.myscheme_url = "https://www.myscheme.gov.in/api/schemes"
        self.timeout = 30
        self.cache_duration = timedelta(hours=1)
        self._cache = {}
        self._cache_time = None
    
    def fetch_schemes(self) -> List[Dict]:
        """
        Fetch schemes from external API
        Returns list of scheme dictionaries
        """
        # Check cache first
        if self._is_cache_valid():
            logger.info("Using cached external schemes")
            return self._cache.get('schemes', [])
        
        try:
            logger.info(f"Fetching schemes from external API: {self.myscheme_url}")
            
            # Note: MyScheme API might require authentication or have different endpoints
            # This is a placeholder implementation
            response = requests.get(
                self.myscheme_url,
                timeout=self.timeout,
                headers={'User-Agent': 'SchemeAllocationPlatform/1.0'}
            )
            
            if response.status_code == 200:
                data = response.json()
                schemes = self._transform_schemes(data)
                
                # Cache the results
                self._cache['schemes'] = schemes
                self._cache_time = datetime.now()
                
                logger.info(f"Successfully fetched {len(schemes)} schemes")
                return schemes
            else:
                logger.error(f"External API returned status {response.status_code}")
                return []
                
        except requests.exceptions.Timeout:
            logger.error("External API request timed out")
            return []
        except requests.exceptions.RequestException as e:
            logger.error(f"External API request failed: {str(e)}")
            return []
        except Exception as e:
            logger.error(f"Unexpected error fetching external schemes: {str(e)}")
            return []
    
    def _transform_schemes(self, raw_data: Dict) -> List[Dict]:
        """
        Transform external API data to our schema
        """
        schemes = []
        
        # The actual structure depends on the real API response
        # This is a placeholder transformation
        if isinstance(raw_data, list):
            items = raw_data
        elif isinstance(raw_data, dict) and 'schemes' in raw_data:
            items = raw_data['schemes']
        else:
            items = []
        
        for item in items:
            try:
                scheme = {
                    'name': item.get('name', item.get('schemeName', 'Unknown Scheme')),
                    'category': item.get('category', item.get('schemeCategory', 'General')),
                    'image_url': item.get('imageUrl', item.get('image', '')),
                    'expiry_date': self._parse_date(item.get('expiryDate', item.get('endDate'))),
                    'min_age': item.get('minAge', 0),
                    'max_age': item.get('maxAge', 100),
                    'gender': item.get('gender', 'Any'),
                    'work_status': item.get('workStatus', item.get('employmentStatus', 'Any')),
                    'income_group': item.get('incomeGroup', item.get('incomeLimit', 'Any')),
                    'living_area': item.get('livingArea', item.get('area', 'Any')),
                    'special_category': item.get('specialCategory', item.get('category', None)),
                    'benefit_amount': item.get('benefitAmount', item.get('benefit', '₹1,000 / month')),
                    'is_default': False,
                    'is_external': True,
                    'source': 'MyScheme',
                    'external_id': item.get('id', item.get('schemeId')),
                    'description': item.get('description', ''),
                    'url': item.get('url', item.get('schemeUrl', '')),
                }
                schemes.append(scheme)
            except Exception as e:
                logger.warning(f"Failed to transform scheme: {str(e)}")
                continue
        
        return schemes
    
    def _parse_date(self, date_str: Optional[str]) -> Optional[str]:
        """Parse date string to YYYY-MM-DD format"""
        if not date_str:
            return None
        
        try:
            # Try different date formats
            for fmt in ['%Y-%m-%d', '%d-%m-%Y', '%d/%m/%Y', '%Y/%m/%d']:
                try:
                    dt = datetime.strptime(date_str, fmt)
                    return dt.strftime('%Y-%m-%d')
                except ValueError:
                    continue
            return None
        except:
            return None
    
    def _is_cache_valid(self) -> bool:
        """Check if cache is still valid"""
        if not self._cache_time:
            return False
        
        age = datetime.now() - self._cache_time
        return age < self.cache_duration
    
    def clear_cache(self):
        """Clear the cache"""
        self._cache = {}
        self._cache_time = None
        logger.info("External schemes cache cleared")


# Singleton instance
external_api = ExternalSchemeAPI()
