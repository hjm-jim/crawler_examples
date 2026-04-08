import requests
from bs4 import BeautifulSoup
import time
import openpyxl
import json

with open('./ref.json', encoding='utf-8') as f:
    cities = json.load(f)

baseurl = f"https://car.yiche.com/newcar/salesrank/?brandId=779&saleType=2"
# 这是查询的网址

workbook = openpyxl.Workbook()
worksheet = workbook.active


no_car = "本月终端量还未发布，选择其他月份试试吧"


def query_one_page(url_it):
    """
    根据设定好的url，爬取单页数据
    """
    try:
        rep = requests.get(url_it)
    except Exception:
        return None
    soup_ = BeautifulSoup(rep.text, 'html.parser')

    all_car_list = soup_.find('div', class_="rk-list-box")
    all_infos = []      #列表形式，往里面添加元组

    # 使用find_all()获取所有直接子标签
    if not all_car_list:
        print(soup_)
        return None
    
    if no_car in all_car_list.get_text():
        all_infos = [('NULL', '0')]
        return all_infos
    # 找到我们需要的页面子标签，把数据提取出来
    for car_type in all_car_list.find_all(recursive=False):
        info = car_type.find('div', class_="rk-car-info-box db-i v-al-m")
        car_brand = info.find('div', class_="rk-car-name")

        sale = car_type.find('div', class_="rk-car-num-box db-i v-al-m")
        num = sale.find('span', class_="rk-car-num")

        all_infos.append(
            (car_brand.get_text().strip(), num.get_text().strip()))
    return all_infos


def save_items(lis, month, city):
    # ['月份', '城市', '品牌', '车型', '终端量']
    for info_ in lis:
        if info_[0] != 'NULL':
            new_lis = [f'2025/{month}/1', city, '鸿蒙智行',
                    info_[0], info_[1].replace('辆', "")]
        else:
            new_lis = [f'2025/{month}/1', city, '鸿蒙智行',
                    info_[0], '无数据']
        worksheet.append(new_lis)


retry = []

# 主循环，以循环方式，从所有城市中爬取所有月份
def main_loop():
    for id, city in cities.items():
        for i in range(1, 12):            # 2025 1-8月
            ii = str(i)
            if len(ii) == 1:
                ii = '0'+ii
            doc_var = f"&date=2025-{ii}-01&cityId={id}"
            url_it = baseurl + doc_var
            ret_dic = query_one_page(url_it)
            if not ret_dic:
                # 加入重试表
                retry.append((url_it, i, city))
                time.sleep(5)
                continue
            save_items(ret_dic, i, city)
            print(f"##ok for {i}月, {city}")
            time.sleep(0.5)
        


def retry_():
    rety = retry
    temp = []
    while True:
        for con in rety:
            url_it, i, city = con
            ret_dic = query_one_page(url_it)
            if not ret_dic:
                # 重试
                temp.append(con)
                time.sleep(5)
                continue
            save_items(ret_dic, i, city)
        if temp != []:
            rety = temp
            temp = []
        else:
            break


worksheet.append(['月份', '城市', '品牌', '车型', '终端量'])
main_loop()
print(retry)
retry_()
workbook.save('aito_2025_11.xlsx')
print("ok!")
