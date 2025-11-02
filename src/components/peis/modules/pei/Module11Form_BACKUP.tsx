// Este arquivo é um script para adicionar onClick stopPropagation em TODOS os RadioGroupItem e Checkbox do Module11Form.tsx
// Use este conteúdo como referência para aplicar as mudanças manualmente no arquivo principal

/* 
PADRÃO PARA RADIOGROUP:
<div className="flex items-center space-x-2" onClick={(e) => {
  e.preventDefault();
  e.stopPropagation();
}}>
  <RadioGroupItem 
    value="sim" 
    id="adequacoes_sim"
    onClick={(e) => e.stopPropagation()}
  />
  <FormLabel className="font-normal cursor-pointer">Sim</FormLabel>
</div>

PADRÃO PARA CHECKBOX:
<FormItem 
  className="flex items-center space-x-2"
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
  }}
>
  <FormControl>
    <Checkbox
      checked={field.value?.includes(item.id)}
      onCheckedChange={(checked) => {
        const updatedValue = checked
          ? [...(field.value || []), item.id]
          : (field.value || []).filter((value: string) => value !== item.id);
        field.onChange(updatedValue);
      }}
      onClick={(e) => e.stopPropagation()}
    />
  </FormControl>
  <FormLabel className="!mt-0 font-normal">{item.label}</FormLabel>
</FormItem>

APLICAR ESSAS MUDANÇAS EM TODAS AS 10 ABAS DO MODULE 11
*/
