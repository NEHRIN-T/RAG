import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET

def search_arxiv(query: str, max_results: int = 5) -> list:
    """
    Search ArXiv API for papers matching the given query string.
    Returns a list of dictionaries with title, authors, year, and link.
    """
    if not query:
        return []

    # Replace spaces with Plus +
    encoded_query = urllib.parse.quote_plus(query)
    
    url = f"http://export.arxiv.org/api/query?search_query=all:{encoded_query}&start=0&max_results={max_results}"
    
    try:
        response = urllib.request.urlopen(url)
        xml_data = response.read()
        
        root = ET.fromstring(xml_data)
        
        # XML namespace for atom feeds
        namespace = {'atom': 'http://www.w3.org/2005/Atom'}
        
        papers = []
        for entry in root.findall('atom:entry', namespace):
            title = entry.find('atom:title', namespace).text
            
            authors = []
            for author in entry.findall('atom:author', namespace):
                authors.append(author.find('atom:name', namespace).text)
                
            published = entry.find('atom:published', namespace).text
            year = published.split('-')[0] if published else "Unknown"
            
            link = entry.find('atom:id', namespace).text
            
            papers.append({
                "title": title.replace('\n', ' ').strip(),
                "authors": ", ".join(authors),
                "year": year,
                "link": link
            })
            
        return papers
    except Exception as e:
        print(f"Error fetching from ArXiv: {str(e)}")
        return []
