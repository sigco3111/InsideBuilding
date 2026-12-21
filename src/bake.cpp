#include "../Engine/Render/room_visibility.hpp"
#include <fstream>
int main(){
    auto field = gamegpt::room_visibility(96,60,16,10,{
        {-0.2,0,-.2,.001,3.9,10}, {0,0,-.2,16,3.9,.001},
        {0,0,9.76,.22,3.9,10}, {15.78,0,0,16,3.9,.22},
        {0,3.89,0,16,4.2,10}
    },4.5,192);
    if(field.size()!=97*61 || field.front()>=field[field.size()/2])return 1;
    std::vector<gamegpt::CeilingEmitter> coves;
    for(int i=0;i<4;i++){
        double x=2.16+i*3.9;
        coves.push_back({x,3.68,.80,3.68,.058,14.,8.5,4.});
        coves.push_back({x,3.68,9.82,3.28,.073,10.,6.,3.});
    }
    const auto light=gamegpt::ceiling_field(96,60,16.,10.,.01,coves,8);
    if(light.size()!=field.size() || light[48].r<=light[48].b)return 2;
    const auto n=field.size();
    for(size_t i=0;i<n;i++){
        const auto& c=light[i];
        for(double v:{c.r,c.g,c.b})field.push_back(static_cast<unsigned char>(std::round(std::min(1.,v)*255.)));
    }
    std::ofstream file("build/ao.bin",std::ios::binary);
    file.write(reinterpret_cast<char*>(field.data()),field.size());
    return !file;
}
