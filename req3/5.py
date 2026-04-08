import json
import openpyxl

workbook = openpyxl.Workbook()
worksheet = workbook.active

with open('345.json','r',encoding='utf-8') as f:
    js = json.load(f)

worksheet.append(['省','市','店铺名称','地址','电话'])


stores = js["result"]       # 列表
for st in stores:
    if st['vehicleStoreType'] == '2':       #体验中心
        # 省，市，店铺名称，地址，电话。
        province = st['province']
        cityName = st['cityName']
        storeFullName = st['storeFullName']
        storeAddress = st['storeAddress']
        tel = st['fixedLinePhoneNumber']
        if tel == '':
            tel = 'Unknown'
        worksheet.append([province,cityName,storeFullName,storeAddress,tel])

workbook.save('text3.xlsx')
print("ok!")