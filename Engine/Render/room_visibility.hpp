#pragma once
#include <algorithm>
#include <cmath>
#include <vector>
namespace gamegpt {
// Diffuse accessibility of a horizontal receiver in a room open on two sides.
// The other walls and columns are finite, axis-aligned solids in room space.
struct RoomBox {double x0,y0,z0,x1,y1,z1;};
inline std::vector<unsigned char> room_visibility(int nx, int nz, double width, double depth,
    const std::vector<RoomBox>& solids, double radius, int samples=128) {
    if(nx<=0 || nz<=0 || width<=0 || depth<=0 || radius<=0 || samples<=0)return {};
    struct Ray{double ix,iy,iz;};
    std::vector<Ray> rays;
    for(int i=0;i<samples;++i){
        double u=(i+.5)/samples, a=(i+.5)*2.399963229728653;
        rays.push_back({1/(std::cos(a)*std::sqrt(u)),1/std::sqrt(1-u),1/(std::sin(a)*std::sqrt(u))});
    }
    std::vector<unsigned char> result;
    for(int j=0;j<=nz;++j) for(int i=0;i<=nx;++i){
        double x=width*i/nx,z=depth*j/nz, sum=0;
        for(auto d:rays){
            double t=radius;
            for(auto b:solids){
                double a0=(b.x0-x)*d.ix,a1=(b.x1-x)*d.ix;
                double c0=(b.z0-z)*d.iz,c1=(b.z1-z)*d.iz;
                const double enter=std::max({0.,std::min(a0,a1),b.y0*d.iy,std::min(c0,c1)});
                const double exit=std::min({t,std::max(a0,a1),b.y1*d.iy,std::max(c0,c1)});
                if(exit>enter)t=enter;
            }
            sum+=1.-std::pow(1.-t/radius,2.);
        }
        result.push_back(static_cast<unsigned char>(std::round(255.*sum/samples)));
    }
    return result;
}
// Visibility of a row of luminous ceiling panels at vertically offset receivers.
// Integrates cosine-weighted irradiance from finite horizontal rectangles.
// The returned linear RGB field includes the projected solid angle and 1/pi.
struct CeilingEmitter {
    double x,y,z,width,depth,r,g,b;
};
struct DiffuseLight {double r=0,g=0,b=0;};
inline std::vector<DiffuseLight> ceiling_field(int nx,int nz,double width,double depth,
    double receiver,const std::vector<CeilingEmitter>& panels,int strata=4) {
    if(nx<1||nz<1||width<=0||depth<=0||strata<1)return {};
    std::vector<DiffuseLight> out((nx+1)*(nz+1));
    for(const auto& light:panels){
        const double dy=light.y-receiver;
        if(dy<=0||light.width<=0||light.depth<=0)continue;
        const double area=light.width*light.depth/(3.141592653589793*strata*strata);
        for(int y=0;y<=nz;y++)for(int x=0;x<=nx;x++){
            double energy=0;
            for(int i=0;i<strata;i++)for(int j=0;j<strata;j++){
                const double dx=width*x/nx-light.x+light.width*((i+.5)/strata-.5);
                const double dz=depth*y/nz-light.z+light.depth*((j+.5)/strata-.5);
                const double d2=dx*dx+dy*dy+dz*dz;
                energy+=dy*dy*area/(d2*d2);
            }
            auto& p=out[y*(nx+1)+x];
            p.r+=light.r*energy;p.g+=light.g*energy;p.b+=light.b*energy;
        }
    }
    return out;
}
}
