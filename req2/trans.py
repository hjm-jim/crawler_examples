import json

"""
这是把所有的城市列表爬取下来的json文件，转换成id:cityname的格式
"""
with open('./all.json', 'r', encoding='utf-8') as f:
    dic = json.load(f)

lis = dic["list"]
dic_new = {}
del(dic)
for i in lis:
    city = i["CityName"]
    id = i["CityId"]
    dic_new[id] = city

with open('./ref.json', 'w+', encoding='utf-8') as f:
    json.dump(dic_new, f, indent=4, ensure_ascii=False)