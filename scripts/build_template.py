"""Builds the free Excel template. Run: python3 scripts/build_template.py, then recalculate."""
import datetime as d
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
F='Arial'; FOREST='102D2B'; EM='176D53'; FRESH='B5E882'; MIST='E7ECE9'; YEL='FFF9D6'
thin=Side(style='thin',color='CFD9D4'); box=Border(bottom=thin)
wb=Workbook()
def sheet(t,title,sub,widths):
    ws=wb.create_sheet(t); ws.sheet_view.showGridLines=False
    ws['A1']=title; ws['A1'].font=Font(name=F,size=18,bold=True,color=FOREST); ws['A2']=sub; ws['A2'].font=Font(name=F,size=10,color='4A625E')
    ws.row_dimensions[1].height=30
    for i,w in enumerate(widths): ws.column_dimensions[chr(65+i)].width=w
    ws.page_setup.orientation='landscape'; ws.page_setup.fitToWidth=1; ws.page_setup.fitToHeight=0; ws.sheet_properties.pageSetUpPr.fitToPage=True
    return ws
def head(ws,row,labels):
    for i,l in enumerate(labels,1):
        c=ws.cell(row,i,l); c.font=Font(name=F,size=10,bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor=FOREST); c.alignment=Alignment(wrap_text=True,vertical='center')
    ws.row_dimensions[row].height=62
def put(ws,ref,v,fmt=None,inp=False,bold=False,wrap=False):
    c=ws[ref]; c.value=v; c.font=Font(name=F,size=10,bold=bold,color='0000FF' if inp else '000000'); c.border=box
    if inp: c.fill=PatternFill('solid',fgColor=YEL)
    if fmt: c.number_format=fmt
    c.alignment=Alignment(wrap_text=wrap,vertical='center' if not wrap else 'top'); return c
wb.remove(wb.active)
GBP='£#,##0.00;-£#,##0.00;-'; N='#,##0;-#,##0;-'; LAST=306; FIRST=7

s=sheet('Start here','Deposit reconciliation template','Free from DepositTally. Know what you\'re owed. At every site.',[4,110])
lines=[('How to use it',None),(1,'On Setup, list your sites and any opening balances.'),(2,'On Monthly log, add one row for each site, each month, in date order. Fill in the yellow cells only.'),(3,'Read Exceptions for the rows to look at, and Summary for the totals by site.'),
('What the colours mean',None),('','Yellow cells with blue text are for you to fill in. Everything else is worked out for you.'),
('How it avoids counting a deposit twice',None),('','There are two balances. Containers: opening + bought - charged to customers - returned. Money: opening owed + expected - received.'),('','When a container is returned, it leaves the container balance and joins the money balance. It is never in both.'),('','If you enter a count of containers on site, any difference is shown as not accounted for in that month, and the next month starts from your count.'),
('What to include',None),('','Only containers that carry a deposit: PET plastic, aluminium and steel, 150ml to 3 litres, inside the scheme.'),('','Under provisional guidance, drinks filled before 1 October 2027 carry no deposit. Leave them out, or you will show a shortfall that does not exist.'),('','Record containers charged to customers only where the customer paid you the deposit.'),
('Limits',None),('',f'The log holds {LAST-FIRST+1} rows and 40 sites. It works month by month, so it does not match individual collections or payments.'),('','The rows already in the log are made-up examples. Delete the yellow cells in those rows before you start.'),('','This is general information, not accounting or tax advice. Scheme rules were checked on 29 December 2026 and may change.'),
('Source',None),('','Exchange for Change, Guidance for Hospitality and update on transition arrangements (30 September 2026): exchangeforchange.co.uk/resources')]
r=4
for a,b in lines:
    if b is None:
        r+=1; c=s.cell(r,1,a); c.font=Font(name=F,size=12,bold=True,color=EM)
    else:
        s.cell(r,1,a).font=Font(name=F,size=10,bold=True); c=s.cell(r,2,b); c.font=Font(name=F,size=10); c.alignment=Alignment(wrap_text=True,vertical='top')
    r+=1

s=sheet('Setup','Setup','Change the yellow cells to suit your business.',[34,22,26,60])
for i,(l,v,f,n) in enumerate([('Deposit per container',0.2,'£0.00','Confirmed at 20p. Source: Exchange for Change.'),('Flag missing containers above',0.02,'0.0%','Our suggested starting point, as a share of containers available. Change it to suit.'),('Flag money differences above',5,'£#,##0.00','Our suggested starting point. Change it to suit.')],4):
    put(s,f'A{i}',l,bold=True); put(s,f'B{i}',v,f,inp=True); put(s,f'D{i}',n)
head(s,8,['Site','Opening containers on site','Opening money owed by the scheme']); 
for i in range(9,49):
    ex={9:('Example hotel',0,0),10:('Example pub',0,0)}.get(i,(None,None,None))
    put(s,f'A{i}',ex[0],inp=True); put(s,f'B{i}',ex[1],N,inp=True); put(s,f'C{i}',ex[2],GBP,inp=True)
put(s,'D8','Opening balances only matter if you start using this after the scheme has begun.')

L=sheet('Monthly log','Monthly log','One row for each site, each month, in date order. Fill in the yellow cells.',[12,22,12,12,13,13,13,13,13,13,13,13,13,13,13,13,13,40])
s2=[('A5','Your entry'),('C5','Containers'),('J5','Money')]
for ref,t in s2: L[ref]=t; L[ref].font=Font(name=F,size=11,bold=True,color=EM)
head(L,6,['Month','Site','Opening containers','Bought (with a deposit)','Charged to customers','Returned to the scheme','Should be on site','Counted on site (optional)','Not accounted for','Deposits paid (worked out)','Deposits on supplier invoices (optional)','Invoice difference','Opening money owed','Reimbursement expected','Reimbursement received','Closing money owed','Overdue from earlier months','What to look at'])
ex=[(d.date(2027,10,1),'Example hotel',3000,400,1800,760,600,300),(d.date(2027,10,1),'Example pub',1200,0,900,295,240,180),(d.date(2027,11,1),'Example hotel',3200,450,2700,700,640,560),(d.date(2027,11,1),'Example pub',1100,0,1050,None,245,0)]
for r in range(FIRST,LAST+1):
    e=ex[r-FIRST] if r-FIRST<len(ex) else (None,)*8; on=f'$B{r}=""'
    put(L,f'A{r}',e[0],'mmm yyyy',inp=True); put(L,f'B{r}',e[1],inp=True)
    prev=lambda col,setup:f'IFERROR(LOOKUP(2,1/($B$6:$B{r-1}=$B{r}),{col}$6:{col}{r-1}),IFERROR(INDEX(Setup!${setup}$9:${setup}$48,MATCH($B{r},Setup!$A$9:$A$48,0)),0))'
    put(L,f'C{r}',f'=IF({on},"",{prev("$S","B")})',N)
    put(L,f'D{r}',e[2],N,inp=True); put(L,f'E{r}',e[3],N,inp=True); put(L,f'F{r}',e[4],N,inp=True)
    put(L,f'G{r}',f'=IF({on},"",C{r}+D{r}-E{r}-F{r})',N); put(L,f'H{r}',e[5],'#,##0',inp=True)
    put(L,f'I{r}',f'=IF(OR({on},H{r}=""),"",G{r}-H{r})',N)
    put(L,f'J{r}',f'=IF({on},"",D{r}*Setup!$B$4)',GBP); put(L,f'K{r}',e[6],GBP,inp=True); put(L,f'L{r}',f'=IF(OR({on},K{r}=""),"",K{r}-J{r})',GBP)
    put(L,f'M{r}',f'=IF({on},"",{prev("$P","C")})',GBP); put(L,f'N{r}',f'=IF({on},"",F{r}*Setup!$B$4)',GBP); put(L,f'O{r}',e[7],GBP,inp=True)
    put(L,f'P{r}',f'=IF({on},"",M{r}+N{r}-O{r})',GBP); put(L,f'Q{r}',f'=IF({on},"",MAX(0,M{r}-O{r}))',GBP)
    t='Setup!$B$6'
    put(L,f'R{r}',f'=IF({on},"",IF(SUMPRODUCT(($A${FIRST}:$A${LAST}=A{r})*($B${FIRST}:$B${LAST}=B{r}))>1,"Same site and month entered twice. ","")&IF(ISNA(MATCH(B{r},Setup!$A$9:$A$48,0)),"Site is not on the Setup list. ","")&IF(G{r}<0,"More containers left than you had. ","")&IF(I{r}="","",IF(I{r}>Setup!$B$5*(C{r}+D{r}),"Containers not accounted for. ",IF(I{r}<0,"Counted more than expected. ","")))&IF(L{r}="","",IF(ABS(L{r})>{t},"Supplier deposit does not match. ",""))&IF(Q{r}>{t},"Reimbursement overdue. ","")&IF(P{r}<-{t},"Paid more than expected. ",""))',wrap=True)
    put(L,f'S{r}',f'=IF({on},"",IF(H{r}="",G{r},H{r}))',N); put(L,f'T{r}',f'=IF(R{r}="","",COUNTIF(R${FIRST}:R{r},"?*"))','0')
L['S6']='Carried forward'; L['T6']='Exception number'
for c in 'ST': L.column_dimensions[c].hidden=True
L.freeze_panes='C7'
dv=DataValidation(type='list',formula1='Setup!$A$9:$A$48',allow_blank=True,showErrorMessage=True,errorTitle='Site',error='Choose a site from the Setup list.'); L.add_data_validation(dv); dv.add(f'B{FIRST}:B{LAST}')
dd=DataValidation(type='date',operator='greaterThan',formula1='45000',allow_blank=True,showErrorMessage=True,errorTitle='Month',error='Enter the first day of the month, for example 01/10/2027.'); L.add_data_validation(dd); dd.add(f'A{FIRST}:A{LAST}')
w=DataValidation(type='whole',operator='greaterThanOrEqual',formula1='0',allow_blank=True,showErrorMessage=True,errorTitle='Containers',error='Enter a whole number, zero or more.'); L.add_data_validation(w)
for c in 'DEFH': w.add(f'{c}{FIRST}:{c}{LAST}')
m=DataValidation(type='decimal',operator='greaterThanOrEqual',formula1='0',allow_blank=True,showErrorMessage=True,errorTitle='Amount',error='Enter an amount in pounds, zero or more.'); L.add_data_validation(m)
for c in 'KO': m.add(f'{c}{FIRST}:{c}{LAST}')
L.conditional_formatting.add(f'R{FIRST}:R{LAST}',FormulaRule(formula=[f'LEN($R{FIRST})>0'],fill=PatternFill('solid',bgColor=FRESH),font=Font(bold=True)))

X=sheet('Exceptions','Exceptions','Rows from the log that need a look. This list fills itself in.',[14,26,18,16,18,60])
X['A4']='Rows to look at'; X['A4'].font=Font(name=F,size=10,bold=True); put(X,'C4',f"=COUNTIF('Monthly log'!R{FIRST}:R{LAST},\"?*\")",'0',bold=True)
head(X,6,['Month','Site','Containers not accounted for','Value at the deposit rate','Money overdue','What to look at'])
for r in range(7,107):
    k=r-6; m=f"MATCH({k},'Monthly log'!$T${FIRST}:$T${LAST},0)"
    for c,src,f in [('A','A','mmm yyyy'),('B','B',None),('C','I',N),('E','Q',GBP),('F','R',None)]:
        put(X,f'{c}{r}',f"=IF({k}>$C$4,\"\",INDEX('Monthly log'!${src}${FIRST}:${src}${LAST},{m}))",f,wrap=c=='F')
    put(X,f'D{r}',f'=IF(OR({k}>$C$4,C{r}=""),"",C{r}*Setup!$B$4)',GBP)
X.freeze_panes='A7'

Y=sheet('Summary','Summary by site','Totals for everything in the log.',[26,14,16,16,16,18,16,16,16])
head(Y,4,['Site','Bought','Charged to customers','Returned','Not accounted for','Share not accounted for','Deposits paid','Reimbursed','Still owed'])
rng=lambda c:f"'Monthly log'!${c}${FIRST}:${c}${LAST}"
for r in range(5,45):
    i=r+4; b=f'$A{r}=""'
    put(Y,f'A{r}',f'=IF(Setup!A{i}="","",Setup!A{i})',bold=True)
    for c,src,f in [('B','D',N),('C','E',N),('D','F',N),('E','I',N),('G','J',GBP),('H','O',GBP)]:
        put(Y,f'{c}{r}',f'=IF({b},"",SUMIFS({rng(src)},{rng("B")},$A{r}))',f)
    put(Y,f'F{r}',f'=IF({b},"",IF(B{r}+Setup!B{i}=0,0,E{r}/(B{r}+Setup!B{i})))','0.0%')
    put(Y,f'I{r}',f'=IF({b},"",Setup!C{i}+SUMIFS({rng("N")},{rng("B")},$A{r})-H{r})',GBP)
put(Y,'A45','All sites',bold=True)
for c,f in [('B',N),('C',N),('D',N),('E',N),('G',GBP),('H',GBP),('I',GBP)]: put(Y,f'{c}45',f'=SUM({c}5:{c}44)',f,bold=True)
put(Y,'F45','=IF(B45+SUM(Setup!B9:B48)=0,0,E45/(B45+SUM(Setup!B9:B48)))','0.0%',bold=True); Y.freeze_panes='B5'
wb.properties.title='Deposit reconciliation template'; wb.properties.creator='DepositTally'
wb.save('public/downloads/deposit-reconciliation-template.xlsx')
