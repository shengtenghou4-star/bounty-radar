"""Look up open, public GitHub engineering issues. No account or token required."""
import argparse,json,re,urllib.parse,urllib.request
from pathlib import Path
def convert(items):
 rows=[]
 for item in items:
  title=item['title']
  if item.get('assignees') or re.search(r'pentest|exploit|vulnerability|hacking|security bounty|bug bounty',title,re.I):continue
  amount=re.search(r'\$\s*([0-9][0-9,]*(?:\.\d{1,2})?)(?![\w.])',title)
  rows.append(dict(title=title[:140],link=item['html_url'],reward=min(1e8,float(amount[1].replace(',','')))if amount else 0,cost=0,hours=4,eligible=0,finish=0,win=0,paid=0,skip=True))
 return rows
if __name__=='__main__':
 cli=argparse.ArgumentParser(description=__doc__)
 cli.add_argument('repo',help='owner/repository')
 cli.add_argument('output',type=Path)
 args=cli.parse_args()
 if not re.fullmatch(r'[a-zA-Z0-9_-]+/[a-zA-Z0-9_.-]+',args.repo):cli.error('Expected owner/repository')
 url='https://api.github.com/search/issues?'+urllib.parse.urlencode({'q':'is:public is:issue is:open no:assignee bounty in:title repo:'+args.repo,'per_page':50})
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'BountyRadar-RC1'}),timeout=25)as response:
  rows=convert(json.load(response)['items'])
 with args.output.open('x',encoding='utf8')as f:json.dump(rows,f,indent=2,ensure_ascii=False)
 print(len(rows),'issues. Verify terms, costs and hours before including any in the ranking.')
