import sys

def search(filename, terms):
    try:
        with open(filename, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
            
        print(f"File size: {len(content)} characters")
        
        for term in terms:
            index = content.find(term)
            if index != -1:
                print(f"Found '{term}' at index {index}")
                start = max(0, index - 50)
                end = min(len(content), index + 50)
                print(f"Context: ...{content[start:end]}...")
            else:
                print(f"'{term}' NOT FOUND")
    except Exception as e:
        print(f"Error: {e}")

search('temp_main.js', ['authToken', 'token', 'localStorage', 'sessionStorage', 'getItem', 'setItem', 'role', 'user'])
