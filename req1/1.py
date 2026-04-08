import requests
from bs4 import BeautifulSoup
import re
import openpyxl

#url = "https://price.pcauto.com.cn/shangjia/c4/"
url = "https://price.pcauto.com.cn/shangjia/c4/nb8463/"

workbook = openpyxl.Workbook()
worksheet = workbook.active
end_num = -1

def query_one_page(url_it, i):
    rep = requests.get(url_it)
    soup_ = BeautifulSoup(rep.text, 'html.parser')


    #初始化end_num
    if i == 1:
        global end_num
        print("获取页面总数")
        p_end = soup_.find(class_="pcauto_page")
        #print(p_end.get_text().split(' '))
        try:
            end_num = int(p_end.get_text().split(' ')[-2])
        except:
            end_num = 1
    #解析一个页面的所有企业

    enterprise_lis_raw = soup_.find(class_="yStore yStore2 clearfix")
    enterprise_lis = enterprise_lis_raw.find_all(class_="liFc")

    all_infos = []
    for enterp in enterprise_lis:
        info_dic = []
        info = enterp.find('div', class_="divYSd")
        count = 0
        for child_elem in info.children:
            #第一个元素
            if count==0:
                a_ = child_elem.find('a')
                title_ = a_['title']
                
                strong_text = a_.find('strong').text
                info_dic = [title_, strong_text]
                #print(title_, strong_text)
            elif count == 6:            #终于猜出来了
                b_ = child_elem.find_all('span')[1]
                address = b_['title']
                info_dic.append(address)
            else:
                raw = child_elem.get_text().strip()
                lis = re.split(r'\s+', raw)
                if lis[0] == '电话：':
                    if len(lis) == 5:
                        tel = lis[1]+lis[2]
                    else:
                        tel = lis[1]
                    # print(tel)
                    info_dic.append(tel)
                elif lis[0] == '主营品牌：':
                    #可能有一些，所以切片  ['主营品牌：', '沃尔沃(进口)', '沃尔沃亚太']
                    # print(brand)
                    br = lis[1]
                    if len(lis) > 2:
                        for b in lis[2:]:
                            br = br +"、"+b
                    info_dic.append(br)
            count += 1
        all_infos.append(info_dic)
    return all_infos

def main_loop():
    i = 1

    while True:
        doc_var = f"p{i}.html"

        url_it = url + doc_var
        ret_dic = query_one_page(url_it,i)
        print("##ok for "+doc_var)
        for info_ in ret_dic:
            worksheet.append(info_)
        i+=1
        if i > end_num:
            break

worksheet.append(['a','b','c','d','e'])
main_loop()
workbook.save('text828.xlsx')
print("ok!")